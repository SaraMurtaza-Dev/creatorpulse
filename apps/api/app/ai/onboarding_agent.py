"""
Web Scraping Agent - Expert in extracting data from websites using OpenAI Agents SDK.
Uses official WebSearchTool and other tools for intelligent web data extraction.
Adapted for our project.
"""

import asyncio
import logging
import re
import time
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Dict, List, Optional, Union, Tuple
from urllib.parse import urljoin, urlparse
import json

import aiohttp
import requests
from bs4 import BeautifulSoup
from playwright.async_api import async_playwright
from selenium import webdriver
from selenium.webdriver.chrome.options import Options as ChromeOptions
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
from fake_useragent import UserAgent
from newspaper import Article
from readability import Document
import trafilatura
from pydantic import BaseModel, Field, validator
from agents import Agent, Runner, WebSearchTool, CodeInterpreterTool, FileSearchTool

logger = logging.getLogger(__name__)


# Smart URL Resolution Functions
async def smart_url_resolver(input_string: str) -> List[str]:
    """
    Intelligently resolve various input formats to candidate URLs.
    
    Args:
        input_string: User input (URL, domain, or company name)
        
    Returns:
        List of candidate URLs to attempt scraping
    """
    input_string = input_string.strip()
    
    # Handle empty or invalid input
    if not input_string or len(input_string) < 2:
        return []
    
    # Pattern detection
    if _is_full_url(input_string):
        return [input_string]
    elif _is_domain(input_string):
        return _generate_domain_variations(input_string)
    else:
        # Assume it's a company name - use AI search
        return await _search_company_website(input_string)


def _is_full_url(input_string: str) -> bool:
    """Check if input is a full URL with protocol."""
    return input_string.startswith(('http://', 'https://'))


def _is_domain(input_string: str) -> bool:
    """Check if input is a domain (has TLD but no protocol or spaces)."""
    # Basic validation first
    if not input_string or ' ' in input_string or input_string.startswith(('http://', 'https://')):
        return False
    
    # Check for valid domain structure: alphanumeric chars, dots, hyphens
    if not re.match(r'^[a-zA-Z0-9.-]+$', input_string):
        return False
    
    # Must contain at least one dot
    if '.' not in input_string:
        return False
    
    # Common TLD patterns (simplified for better performance)
    tld_pattern = r'\.(com|org|net|io|co|uk|ca|au|de|fr|jp|in|br|ru|cn|info|biz|us|me|tv|cc|ly|be|nl|se|no|dk|fi|pl|it|es|pt|gr|tr|il|ae|sa|eg|za|ng|ke|gh|ma|tn|dz|sd|so|et|ug|tz|rw|bi|mw|zm|bw|sz|ls|na|mg|mu|sc|km|dj|er|ss|cf|td|cg|cm|ga|gq|st|ao|mz|zw|ai|ag|ar|aw|bb|bz|bo|br|cl|cr|cu|dm|do|ec|sv|fk|gd|gt|gy|hn|ht|jm|kn|lc|mx|ni|pa|py|pe|sr|tt|uy|ve|vg|vi|as|au|ck|fj|fm|gu|ki|mh|mp|nc|nf|nr|nu|nz|pf|pg|pn|pw|sb|tk|to|tv|vu|wf|ws|yt|ac|ad|af|al|am|aq|as|at|aw|ax|az|ba|bd|bf|bg|bh|bi|bj|bl|bm|bn|bt|bv|by|bz|cd|ch|ci|ck|cl|cm|cn|cr|cv|cw|cx|cy|cz|dj|dk|dm|do|dz|ee|eg|eh|er|es|et|fj|fk|fm|fo|gb|ge|gf|gg|gh|gi|gl|gm|gn|gp|gq|gs|gt|gu|gw|gy|hk|hm|hn|hr|ht|hu|id|ie|im|iq|ir|is|je|jo|kg|kh|ki|km|kn|kp|kr|kw|ky|kz|la|lb|lc|li|lk|lr|ls|lt|lu|lv|ly|ma|mc|md|mf|mh|mk|ml|mm|mn|mo|mp|mq|mr|ms|mt|mu|mv|mw|mx|my|mz|nc|ne|nf|ng|ni|nl|np|nr|nu|nz|om|pa|pe|pf|pg|ph|pk|pm|pn|pr|ps|pt|pw|py|qa|re|ro|rs|ru|rw|sb|sc|sd|sg|sh|si|sj|sk|sl|sm|sn|so|sr|ss|st|sv|sx|sy|sz|tc|td|tf|tg|th|tj|tk|tl|tm|tn|to|tr|tt|tv|tw|tz|ua|ug|um|uy|uz|va|vc|ve|vg|vi|vn|vu|wf|ws|ye|yt|za|zm|zw)$'
    
    # Check if it contains a valid TLD
    has_tld = bool(re.search(tld_pattern, input_string, re.IGNORECASE))
    
    # Additional checks for valid domain structure
    parts = input_string.split('.')
    if len(parts) < 2:
        return False
    
    # Each part should be valid (not empty, not start/end with hyphen)
    for part in parts:
        if not part or part.startswith('-') or part.endswith('-'):
            return False
    
    return has_tld


def _generate_domain_variations(domain: str) -> List[str]:
    """Generate URL variations for a domain."""
    # Remove www. prefix if present for base domain
    base_domain = domain
    if domain.startswith('www.'):
        base_domain = domain[4:]
    
    variations = [
        f"https://{base_domain}",
        f"https://www.{base_domain}",
        f"http://{base_domain}",
        f"http://www.{base_domain}"
    ]
    
    # If original had www, prioritize www variations
    if domain.startswith('www.'):
        variations = [
            f"https://www.{base_domain}",
            f"https://{base_domain}",
            f"http://www.{base_domain}",
            f"http://{base_domain}"
        ]
    
    return variations


async def _search_company_website(company_name: str) -> List[str]:
    """Use AI agent to search for company website."""
    try:
        # Create AI agent with WebSearchTool
        agent = Agent(
            name="CompanyWebsiteFinder",
            instructions=(
                f"Find the official website for the company '{company_name}'. "
                f"Search for the company's official website URL. "
                f"Return only the main website URL (e.g., https://companyname.com). "
                f"If you find multiple URLs, return the most official/main one. "
                f"Format your response as just the URL, nothing else."
            ),
            model="gpt-4o",
            tools=[WebSearchTool()]
        )
        
        # Run the search
        result = await Runner.run(agent, f"Find the official website for {company_name}")
        
        # Extract URL from response
        response_text = str(result.final_output)
        
        # Look for URLs in the response
        url_pattern = r'https?://[^\s<>"\'.,;:!?)]+'
        urls = re.findall(url_pattern, response_text)
        
        if urls:
            # Clean and validate the first URL found
            clean_url = urls[0].rstrip('.,;:!?)')
            # Ensure it's a complete URL with domain
            if '.' in clean_url and len(clean_url.split('//', 1)[-1].split('/')[0]) > 3:
                return [clean_url]
        
        # Fallback: try common patterns
        clean_name = re.sub(r'[^\w\s]', '', company_name.lower())
        clean_name = re.sub(r'\s+', '', clean_name)
        if clean_name:  # Only if we have a valid name
            return [
                f"https://{clean_name}.com",
                f"https://www.{clean_name}.com"
            ]
        else:
            return []
            
    except Exception as e:
        logger.warning(f"AI search failed for company '{company_name}': {e}")
        # Fallback to common patterns
        clean_name = re.sub(r'[^\w\s]', '', company_name.lower())
        clean_name = re.sub(r'\s+', '', clean_name)
        if clean_name:  # Only if we have a valid name
            return [
                f"https://{clean_name}.com",
                f"https://www.{clean_name}.com"
            ]
        else:
            return []


async def validate_and_test_url(url: str, timeout: int = 10) -> Dict[str, Any]:
    """
    Test if a URL is accessible with a HEAD request.
    
    Args:
        url: URL to test
        timeout: Request timeout in seconds
        
    Returns:
        Dictionary with accessibility info
    """
    try:
        async with aiohttp.ClientSession() as session:
            async with session.head(
                url, 
                timeout=aiohttp.ClientTimeout(total=timeout),
                allow_redirects=True
            ) as response:
                return {
                    "accessible": True,
                    "status_code": response.status,
                    "final_url": str(response.url),
                    "content_type": response.headers.get('content-type', ''),
                    "error": None
                }
    except Exception as e:
        return {
            "accessible": False,
            "status_code": None,
            "final_url": url,
            "content_type": '',
            "error": str(e)
        }


class ScrapingMethod(str, Enum):
    """Available scraping methods."""
    REQUESTS = "requests"
    SELENIUM = "selenium"
    PLAYWRIGHT = "playwright"
    NEWSPAPER = "newspaper"
    TRAFILATURA = "trafilatura"
    READABILITY = "readability"


class DataType(str, Enum):
    """Types of data that can be extracted."""
    TEXT = "text"
    LINKS = "links"
    IMAGES = "images"
    TABLES = "tables"
    FORMS = "forms"
    METADATA = "metadata"
    CONTENT = "content"
    STRUCTURED = "structured"


@dataclass
class ScrapingConfig:
    """Configuration for web scraping operations."""
    method: ScrapingMethod = ScrapingMethod.REQUESTS
    timeout: int = 30
    max_retries: int = 3
    delay_between_requests: float = 1.0
    user_agent: Optional[str] = None
    headers: Dict[str, str] = field(default_factory=dict)
    proxy: Optional[str] = None
    javascript_enabled: bool = False
    wait_for_element: Optional[str] = None
    screenshot: bool = False
    validate_ssl: bool = True


@dataclass
class ScrapingResult:
    """Result of a web scraping operation."""
    url: str
    success: bool
    data: Dict[str, Any] = field(default_factory=dict)
    error: Optional[str] = None
    method_used: ScrapingMethod = ScrapingMethod.REQUESTS
    response_time: float = 0.0
    status_code: Optional[int] = None
    metadata: Dict[str, Any] = field(default_factory=dict)


class WebScrapingRequest(BaseModel):
    """Request model for web scraping operations."""
    url: str = Field(..., description="URL to scrape")
    method: ScrapingMethod = Field(ScrapingMethod.REQUESTS, description="Scraping method to use")
    data_types: List[DataType] = Field(default=[DataType.CONTENT], description="Types of data to extract")
    # config: Optional[ScrapingConfig] = Field(None, description="Custom scraping configuration") # Removed complicated config from pydantic for simpler API usually
    selectors: Optional[Dict[str, str]] = Field(None, description="CSS selectors for specific elements")
    extract_patterns: Optional[Dict[str, str]] = Field(None, description="Regex patterns for data extraction")
    
    @validator('url')
    def validate_url(cls, v):
        # Accept any string input - validation will happen in smart resolution
        if not isinstance(v, str) or not v.strip():
            raise ValueError('URL must be a non-empty string')
        return v.strip()


class WebScrapingResponse(BaseModel):
    """Response model for web scraping operations."""
    success: bool
    data: Dict[str, Any]
    error: Optional[str] = None
    method_used: ScrapingMethod
    response_time: float
    status_code: Optional[int] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)


class WebScrapingAgent:
    """Expert web scraping agent using OpenAI Agents SDK with WebSearchTool and other tools."""
    
    def __init__(self, default_config: Optional[ScrapingConfig] = None):
        self.default_config = default_config or ScrapingConfig()
        self.ua = UserAgent()
        self.session = None
        self.browser = None
        self.playwright_browser = None
        self.ai_agent = None
        
    async def __aenter__(self):
        """Async context manager entry."""
        self.session = aiohttp.ClientSession()
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit."""
        if self.session:
            await self.session.close()
        if self.browser:
            self.browser.quit()
        if self.playwright_browser:
            await self.playwright_browser.close()

    def _get_headers(self, config: ScrapingConfig) -> Dict[str, str]:
        """Generate headers for requests."""
        headers = {
            'User-Agent': config.user_agent or self.ua.random,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
        }
        headers.update(config.headers)
        return headers

    async def _scrape_with_requests(self, url: str, config: ScrapingConfig, data_types: List[DataType]) -> ScrapingResult:
        """Scrape using requests library."""
        start_time = time.time()
        
        try:
            headers = self._get_headers(config)
            
            async with self.session.get(
                url, 
                headers=headers, 
                timeout=aiohttp.ClientTimeout(total=config.timeout),
                ssl=config.validate_ssl
            ) as response:
                content = await response.text()
                response_time = time.time() - start_time
                
                soup = BeautifulSoup(content, 'html.parser')
                data = await self._extract_data(soup, data_types, url)
                
                return ScrapingResult(
                    url=url,
                    success=True,
                    data=data,
                    method_used=ScrapingMethod.REQUESTS,
                    response_time=response_time,
                    status_code=response.status,
                    metadata={'content_length': len(content)}
                )
                
        except Exception as e:
            logger.error(f"Requests scraping failed for {url}: {e}")
            return ScrapingResult(
                url=url,
                success=False,
                error=str(e),
                method_used=ScrapingMethod.REQUESTS,
                response_time=time.time() - start_time
            )

    async def _scrape_with_selenium(self, url: str, config: ScrapingConfig, data_types: List[DataType]) -> ScrapingResult:
        """Scrape using Selenium WebDriver."""
        # Simplified for now to avoid complexity unless fully set up
        return ScrapingResult(
             url=url,
             success=False,
             error="Selenium not fully configured with webdriver path in this environment.",
             method_used=ScrapingMethod.SELENIUM
        )


    async def _scrape_with_playwright(self, url: str, config: ScrapingConfig, data_types: List[DataType]) -> ScrapingResult:
        """Scrape using Playwright."""
        start_time = time.time()
        
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                page = await browser.new_page()
                
                # Set user agent
                if config.user_agent:
                    await page.set_extra_http_headers({'User-Agent': config.user_agent})
                
                # Navigate to page
                await page.goto(url, timeout=config.timeout * 1000)
                
                # Wait for specific element if specified
                if config.wait_for_element:
                    await page.wait_for_selector(config.wait_for_element, timeout=config.timeout * 1000)
                
                # Take screenshot if requested
                # if config.screenshot:
                #     screenshot_path = f"screenshot_{int(time.time())}.png"
                #     await page.screenshot(path=screenshot_path)
                
                # Get page content
                content = await page.content()
                soup = BeautifulSoup(content, 'html.parser')
                data = await self._extract_data(soup, data_types, url)
                
                response_time = time.time() - start_time
                
                await browser.close()
                
                return ScrapingResult(
                    url=url,
                    success=True,
                    data=data,
                    method_used=ScrapingMethod.PLAYWRIGHT,
                    response_time=response_time,
                    metadata={'page_title': await page.title()}
                )
                
        except Exception as e:
            logger.error(f"Playwright scraping failed for {url}: {e}")
            return ScrapingResult(
                url=url,
                success=False,
                error=str(e),
                method_used=ScrapingMethod.PLAYWRIGHT,
                response_time=time.time() - start_time
            )

    async def _scrape_with_newspaper(self, url: str, config: ScrapingConfig, data_types: List[DataType]) -> ScrapingResult:
        """Scrape using newspaper3k library."""
        start_time = time.time()
        
        try:
            article = Article(url)
            article.download()
            article.parse()
            
            data = {}
            if DataType.CONTENT in data_types:
                data['content'] = article.text
            if DataType.METADATA in data_types:
                data['metadata'] = {
                    'title': article.title,
                    'authors': article.authors,
                    'publish_date': article.publish_date.isoformat() if article.publish_date else None,
                    'top_image': article.top_image,
                    'summary': article.summary,
                    'keywords': article.keywords,
                    'tags': article.tags
                }
            
            response_time = time.time() - start_time
            
            return ScrapingResult(
                url=url,
                success=True,
                data=data,
                method_used=ScrapingMethod.NEWSPAPER,
                response_time=response_time
            )
            
        except Exception as e:
            logger.error(f"Newspaper scraping failed for {url}: {e}")
            return ScrapingResult(
                url=url,
                success=False,
                error=str(e),
                method_used=ScrapingMethod.NEWSPAPER,
                response_time=time.time() - start_time
            )

    async def _scrape_with_trafilatura(self, url: str, config: ScrapingConfig, data_types: List[DataType]) -> ScrapingResult:
        """Scrape using trafilatura library."""
        start_time = time.time()
        
        try:
            headers = self._get_headers(config)
            
            async with self.session.get(
                url, 
                headers=headers, 
                timeout=aiohttp.ClientTimeout(total=config.timeout)
            ) as response:
                content = await response.text()
                
                # Extract content using trafilatura
                extracted_content = trafilatura.extract(content)
                
                data = {}
                if DataType.CONTENT in data_types and extracted_content:
                    data['content'] = extracted_content
                
                response_time = time.time() - start_time
                
                return ScrapingResult(
                    url=url,
                    success=True,
                    data=data,
                    method_used=ScrapingMethod.TRAFILATURA,
                    response_time=response_time,
                    status_code=response.status
                )
                
        except Exception as e:
            logger.error(f"Trafilatura scraping failed for {url}: {e}")
            return ScrapingResult(
                url=url,
                success=False,
                error=str(e),
                method_used=ScrapingMethod.TRAFILATURA,
                response_time=time.time() - start_time
            )

    async def _scrape_with_readability(self, url: str, config: ScrapingConfig, data_types: List[DataType]) -> ScrapingResult:
        """Scrape using readability-lxml library."""
        start_time = time.time()
        
        try:
            headers = self._get_headers(config)
            
            async with self.session.get(
                url, 
                headers=headers, 
                timeout=aiohttp.ClientTimeout(total=config.timeout)
            ) as response:
                content = await response.text()
                
                # Extract readable content
                doc = Document(content)
                readable_content = doc.summary()
                
                data = {}
                if DataType.CONTENT in data_types and readable_content:
                    data['content'] = readable_content
                if DataType.METADATA in data_types:
                    data['metadata'] = {
                        'title': doc.title(),
                        'short_title': doc.short_title()
                    }
                
                response_time = time.time() - start_time
                
                return ScrapingResult(
                    url=url,
                    success=True,
                    data=data,
                    method_used=ScrapingMethod.READABILITY,
                    response_time=response_time,
                    status_code=response.status
                )
                
        except Exception as e:
            logger.error(f"Readability scraping failed for {url}: {e}")
            return ScrapingResult(
                url=url,
                success=False,
                error=str(e),
                method_used=ScrapingMethod.READABILITY,
                response_time=time.time() - start_time
            )

    async def _extract_data(self, soup: BeautifulSoup, data_types: List[DataType], base_url: str) -> Dict[str, Any]:
        """Extract data from BeautifulSoup object based on requested data types."""
        data = {}
        
        for data_type in data_types:
            if data_type == DataType.TEXT:
                data['text'] = soup.get_text(strip=True)
                
            elif data_type == DataType.LINKS:
                links = []
                for link in soup.find_all('a', href=True):
                    href = link['href']
                    absolute_url = urljoin(base_url, href)
                    links.append({
                        'url': absolute_url,
                        'text': link.get_text(strip=True),
                        'title': link.get('title', '')
                    })
                data['links'] = links
                
            elif data_type == DataType.IMAGES:
                images = []
                for img in soup.find_all('img', src=True):
                    src = img['src']
                    absolute_url = urljoin(base_url, src)
                    images.append({
                        'url': absolute_url,
                        'alt': img.get('alt', ''),
                        'title': img.get('title', ''),
                        'width': img.get('width'),
                        'height': img.get('height')
                    })
                data['images'] = images
                
            elif data_type == DataType.TABLES:
                tables = []
                for table in soup.find_all('table'):
                    table_data = []
                    for row in table.find_all('tr'):
                        row_data = []
                        for cell in row.find_all(['td', 'th']):
                            row_data.append(cell.get_text(strip=True))
                        if row_data:
                            table_data.append(row_data)
                    if table_data:
                        tables.append(table_data)
                data['tables'] = tables
                
            elif data_type == DataType.FORMS:
                forms = []
                for form in soup.find_all('form'):
                    form_data = {
                        'action': form.get('action', ''),
                        'method': form.get('method', 'get'),
                        'fields': []
                    }
                    for input_field in form.find_all(['input', 'textarea', 'select']):
                        field_data = {
                            'type': input_field.get('type', input_field.name),
                            'name': input_field.get('name', ''),
                            'value': input_field.get('value', ''),
                            'placeholder': input_field.get('placeholder', ''),
                            'required': input_field.has_attr('required')
                        }
                        form_data['fields'].append(field_data)
                    forms.append(form_data)
                data['forms'] = forms
                
            elif data_type == DataType.METADATA:
                metadata = {
                    'title': soup.title.string if soup.title else '',
                    'description': '',
                    'keywords': '',
                    'author': '',
                    'viewport': '',
                    'charset': ''
                }
                
                # Extract meta tags
                for meta in soup.find_all('meta'):
                    name = meta.get('name', '').lower()
                    property_attr = meta.get('property', '').lower()
                    content = meta.get('content', '')
                    
                    if name == 'description':
                        metadata['description'] = content
                    elif name == 'keywords':
                        metadata['keywords'] = content
                    elif name == 'author':
                        metadata['author'] = content
                    elif name == 'viewport':
                        metadata['viewport'] = content
                    elif property_attr == 'og:title':
                        metadata['og_title'] = content
                    elif property_attr == 'og:description':
                        metadata['og_description'] = content
                    elif property_attr == 'og:image':
                        metadata['og_image'] = content
                
                # Extract charset
                charset_meta = soup.find('meta', charset=True)
                if charset_meta:
                    metadata['charset'] = charset_meta['charset']
                
                data['metadata'] = metadata
                
            elif data_type == DataType.CONTENT:
                # Remove script and style elements
                for script in soup(["script", "style"]):
                    script.decompose()
                data['content'] = soup.get_text(strip=True)
        
        return data

    async def scrape_url(self, request: WebScrapingRequest) -> WebScrapingResponse:
        """Main method to scrape a URL with specified configuration."""
        config = self.default_config
        
        # Override method if specified in request
        if request.method != ScrapingMethod.REQUESTS:
            config = ScrapingConfig(**config.__dict__)
            config.method = request.method
        
        # Add delay between requests
        if config.delay_between_requests > 0:
            await asyncio.sleep(config.delay_between_requests)
        
        # Choose scraping method
        if config.method == ScrapingMethod.REQUESTS:
            result = await self._scrape_with_requests(request.url, config, request.data_types)
        elif config.method == ScrapingMethod.SELENIUM:
            result = await self._scrape_with_selenium(request.url, config, request.data_types)
        elif config.method == ScrapingMethod.PLAYWRIGHT:
            result = await self._scrape_with_playwright(request.url, config, request.data_types)
        elif config.method == ScrapingMethod.NEWSPAPER:
            result = await self._scrape_with_newspaper(request.url, config, request.data_types)
        elif config.method == ScrapingMethod.TRAFILATURA:
            result = await self._scrape_with_trafilatura(request.url, config, request.data_types)
        elif config.method == ScrapingMethod.READABILITY:
            result = await self._scrape_with_readability(request.url, config, request.data_types)
        else:
            raise ValueError(f"Unsupported scraping method: {config.method}")
        
        # Apply custom selectors if provided
        if request.selectors and result.success:
            result.data.update(await self._apply_selectors(result.data, request.selectors))
        
        # Apply regex patterns if provided
        if request.extract_patterns and result.success:
            result.data.update(await self._apply_patterns(result.data, request.extract_patterns))
        
        return WebScrapingResponse(
            success=result.success,
            data=result.data,
            error=result.error,
            method_used=result.method_used,
            response_time=result.response_time,
            status_code=result.status_code,
            metadata=result.metadata
        )

    async def scrape_with_smart_resolution(self, input_string: str, data_types: List[DataType] = None, 
                                         method: ScrapingMethod = ScrapingMethod.REQUESTS) -> WebScrapingResponse:
        """
        Scrape using smart URL resolution to handle various input formats.
        """
        if data_types is None:
            data_types = [DataType.CONTENT, DataType.METADATA]
        
        # Resolve input to candidate URLs
        candidate_urls = await smart_url_resolver(input_string)
        
        if not candidate_urls:
            return WebScrapingResponse(
                success=False,
                data={},
                error=f"Could not resolve input '{input_string}' to any valid URLs",
                method_used=method,
                response_time=0.0,
                metadata={"input": input_string, "candidate_urls": []}
            )
        
        # Track attempts for error reporting
        attempts = []
        last_error = None
        
        # Try each candidate URL
        for url in candidate_urls:
            try:
                # Quick accessibility check first
                url_test = await validate_and_test_url(url, timeout=5)
                attempts.append({
                    "url": url,
                    "accessible": url_test["accessible"],
                    "status_code": url_test["status_code"],
                    "error": url_test["error"]
                })
                
                if not url_test["accessible"]:
                    last_error = f"URL not accessible: {url_test['error']}"
                    continue
                
                # Create scraping request
                request = WebScrapingRequest(
                    url=url,
                    method=method,
                    data_types=data_types
                )
                
                # Attempt scraping
                result = await self.scrape_url(request)
                
                if result.success:
                    # Add resolution metadata
                    result.metadata.update({
                        "input": input_string,
                        "resolved_url": url,
                        "candidate_urls": candidate_urls,
                        "attempts": attempts
                    })
                    return result
                else:
                    last_error = result.error
                    
            except Exception as e:
                attempts.append({
                    "url": url,
                    "accessible": False,
                    "status_code": None,
                    "error": str(e)
                })
                last_error = str(e)
                continue
        
        # All attempts failed
        return WebScrapingResponse(
            success=False,
            data={},
            error=f"All URL attempts failed. Last error: {last_error}",
            method_used=method,
            response_time=0.0,
            metadata={
                "input": input_string,
                "candidate_urls": candidate_urls,
                "attempts": attempts
            }
        )

    async def _apply_selectors(self, data: Dict[str, Any], selectors: Dict[str, str]) -> Dict[str, Any]:
        """Apply CSS selectors to extract specific elements."""
        # This would require re-parsing the HTML with BeautifulSoup
        return {}

    async def _apply_patterns(self, data: Dict[str, Any], patterns: Dict[str, str]) -> Dict[str, Any]:
        """Apply regex patterns to extract specific data."""
        extracted = {}
        
        for key, pattern in patterns.items():
            try:
                regex = re.compile(pattern, re.IGNORECASE | re.MULTILINE)
                matches = []
                
                # Search in text content
                if 'content' in data:
                    matches.extend(regex.findall(data['content']))
                
                # Search in metadata
                if 'metadata' in data and isinstance(data['metadata'], dict):
                    for value in data['metadata'].values():
                        if isinstance(value, str):
                            matches.extend(regex.findall(value))
                
                extracted[key] = matches
            except re.error as e:
                logger.warning(f"Invalid regex pattern '{pattern}': {e}")
        
        return extracted

    async def scrape_multiple_urls(self, requests: List[WebScrapingRequest]) -> List[WebScrapingResponse]:
        """Scrape multiple URLs concurrently."""
        tasks = [self.scrape_url(req) for req in requests]
        return await asyncio.gather(*tasks, return_exceptions=True)

    def create_ai_agent(self) -> Agent:
        """Create an OpenAI Agent with WebSearchTool and other tools for intelligent web scraping."""
        return Agent(
            name="WebScrapingExpert",
            instructions=(
                "You are an expert web scraping agent with deep knowledge of data extraction techniques. "
                "You can help users extract specific information from websites using various methods including "
                "web search, requests, Selenium, Playwright, and specialized libraries like newspaper3k and trafilatura. "
                "You understand HTML structure, CSS selectors, and can handle JavaScript-heavy sites. "
                "Always provide clean, structured data and suggest the best scraping method for each use case. "
                "Consider factors like site complexity, data type, and performance requirements when making recommendations. "
                "Use the WebSearchTool to find relevant information and websites, then use appropriate scraping methods "
                "to extract the required data. You can also use CodeInterpreterTool to analyze and process the extracted data."
            ),
            model="gpt-4o",
            tools=[
                WebSearchTool()
            ]
        )

async def extract_business_intelligence(inputs: List[str]) -> Dict[str, Any]:
    """
    Extract business intelligence from multiple inputs (URLs, domains, or company names).
    """
    try:
        logger.info(f"Starting business intelligence extraction from {len(inputs)} inputs")
        
        # Use smart resolution to scrape all inputs
        async with WebScrapingAgent() as agent:
            results = []
            successful_inputs = []
            
            for input_string in inputs:
                try:
                    # Use smart resolution for each input - prefer requests first for speed, then others if needed
                    result = await agent.scrape_with_smart_resolution(
                        input_string=input_string,
                        data_types=[DataType.CONTENT, DataType.METADATA, DataType.LINKS],
                        method=ScrapingMethod.REQUESTS
                    )
                    
                    if result.success:
                        results.append(result)
                        successful_inputs.append(input_string)
                        logger.info(f"Successfully scraped: {input_string} -> {result.metadata.get('resolved_url', 'unknown')}")
                    else:
                        logger.warning(f"Failed to scrape: {input_string} - {result.error}")
                        
                except Exception as e:
                    logger.error(f"Error processing input '{input_string}': {e}")
                    continue
        
        if not results:
            logger.error("No successful scrapes from any input")
            return {
                "business_name": "Unknown Company",
                "business_description": "Unable to extract business information from provided inputs.",
                "vision": "Vision statement could not be extracted.",
                "mission": "Mission statement could not be extracted.",
                "unique_selling_points": "Unique selling points could not be extracted.",
                "business_categories": "Business categories could not be extracted.",
                "sources": inputs,
                "error": "All scraping attempts failed"
            }
        
        # Process results and extract business intelligence
        business_data = await _process_business_intelligence(results, successful_inputs)
        
        logger.info("Business intelligence extraction completed successfully")
        return business_data
        
    except Exception as e:
        logger.error(f"Business intelligence extraction failed: {e}")
        return {
            "business_name": "Unknown Company",
            "business_description": "Unable to extract business information from provided inputs.",
            "vision": "Vision statement could not be extracted.",
            "mission": "Mission statement could not be extracted.",
            "unique_selling_points": "Unique selling points could not be extracted.",
            "business_categories": "Business categories could not be extracted.",
            "sources": inputs,
            "error": str(e)
        }


async def _process_business_intelligence(results: List[WebScrapingResponse], inputs: List[str]) -> Dict[str, Any]:
    """
    Process scraping results to extract structured business intelligence.
    """
    # Combine all content from successful scrapes
    all_content = ""
    all_metadata = {}
    successful_urls = []
    
    for i, result in enumerate(results):
        if result.success and result.data:
            # Get the resolved URL from metadata, fallback to input
            resolved_url = result.metadata.get('resolved_url', inputs[i])
            original_input = result.metadata.get('input', inputs[i])
            
            all_content += f"\\n\\n--- Content from {original_input} (resolved to {resolved_url}) ---\\n\\n"
            if 'content' in result.data and result.data['content']:
                content = result.data['content']
                if isinstance(content, str):
                    all_content += content
                elif isinstance(content, list):
                    all_content += ' '.join(str(item) for item in content)
            if 'metadata' in result.data and result.data['metadata']:
                metadata = result.data['metadata']
                if isinstance(metadata, dict):
                    all_metadata.update(metadata)
            successful_urls.append(resolved_url)
    
    if not all_content.strip():
        return {
            "business_name": "Unknown Company",
            "business_description": "No content could be extracted from the provided inputs.",
            "vision": "Vision statement could not be extracted.",
            "mission": "Mission statement could not be extracted.",
            "unique_selling_points": "Unique selling points could not be extracted.",
            "business_categories": "Business categories could not be extracted.",
            "sources": inputs
        }
    
    # Extract business intelligence using AI agent
    try:
        agent = WebScrapingAgent()
        ai_agent = agent.create_ai_agent()
        
        instructions = f"""
        You are an expert business intelligence analyst. Clean and analyze the following website content to extract professional, user-friendly business information.
        
        CONTENT TO ANALYZE:
        {all_content[:6000]}
        
        METADATA:
        {all_metadata}
        
        EXTRACTION REQUIREMENTS:
        
        1. BUSINESS NAME: Extract ONLY the clean company name (no URLs, no extra text, just the company name)
        2. BUSINESS DESCRIPTION: Write a professional 2-3 sentence description of what the company does, their services, and expertise. Make it clear and engaging.
        3. VISION STATEMENT: Create a compelling 1-2 sentence vision statement. Look for phrases like "our vision", "we envision", "our goal is to", "we strive to", "we aim to", "we dream of", "we see a future where". If not found, create a professional vision based on their goals.
        4. MISSION STATEMENT: Write a clear 1-2 sentence mission statement. Look for phrases like "our mission", "we are committed to", "our purpose is", "we exist to", "we are dedicated to". If not found, create a professional mission based on their services and values.
        5. UNIQUE SELLING POINTS: Extract 3-5 clean, professional key differentiators. Format as: "Point 1, Point 2, Point 3" - no HTML, no extra text, just clean selling points.
        6. BUSINESS CATEGORIES: List 3-5 relevant industry categories. Format as: "Category 1, Category 2, Category 3"
        
        CLEANING RULES:
        - Remove all HTML tags, URLs, and navigation text
        - Remove phone numbers, emails, and contact information
        - Remove repetitive text and navigation elements
        - Clean up any garbled or messy text
        - Make everything professional and readable
        
        QUALITY STANDARDS:
        - Business name should be clean and professional
        - Descriptions should be clear and engaging
        - Vision should be inspiring and forward-looking
        - Mission should be clear and purpose-driven
        - Selling points should be specific and compelling
        - Categories should be relevant and professional
        
        RESPONSE FORMAT (JSON):
        {{
            "business_name": "Clean Company Name",
            "business_description": "Professional description of what the company does and their expertise",
            "vision": "Inspiring vision statement about the company's future goals",
            "mission": "Clear mission statement about the company's purpose and values",
            "unique_selling_points": "Key differentiator 1, Key differentiator 2, Key differentiator 3",
            "business_categories": "Category 1, Category 2, Category 3"
        }}
        """
        
        # Run the AI agent
        result = await Runner.run(ai_agent, instructions)
        
        # Parse the AI response
        try:
            # Try to extract JSON from the response
            response_text = result.final_output
            if isinstance(response_text, str):
                # Look for JSON in the response
                import re
                json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
                if json_match:
                    import json
                    business_data = json.loads(json_match.group())
                else:
                    # Fallback: create structured data from text
                    business_data = _parse_ai_response(response_text)
            else:
                business_data = response_text # Assume it's already dict or something usable
        except Exception as parse_error:
            logger.warning(f"Failed to parse AI response: {parse_error}")
            business_data = _parse_ai_response(str(result.final_output))
        
        if not isinstance(business_data, dict):
             business_data = _parse_ai_response(str(business_data))

        # Ensure all required fields are present
        business_data = _ensure_required_fields(business_data)
        business_data["sources"] = successful_urls
        
        return business_data
        
    except Exception as e:
        logger.error(f"AI processing failed: {e}")
        return _fallback_business_extraction(all_content, successful_urls)


def _parse_ai_response(response_text: str) -> Dict[str, str]:
    """Parse AI response text to extract business information."""
    business_data = {}
    
    # Simple text parsing to extract information
    lines = response_text.split('\\n') # escaped \n
    if len(lines) == 1:
        lines = response_text.split('\n')

    for line in lines:
        line = line.strip()
        if not line:
            continue
            
        # Look for key-value patterns
        if ':' in line and any(key in line.lower() for key in ['business', 'vision', 'mission', 'unique', 'category']):
            parts = line.split(':', 1)
            if len(parts) == 2:
                key = parts[0].strip().lower().replace(' ', '_')
                value = parts[1].strip()
                
                # Map to our expected keys
                if 'business_name' in key or 'company_name' in key:
                    business_data['business_name'] = value
                elif 'business_description' in key or 'description' in key:
                    business_data['business_description'] = value
                elif 'vision' in key:
                    business_data['vision'] = value
                elif 'mission' in key:
                    business_data['mission'] = value
                elif 'unique' in key or 'selling' in key:
                    business_data['unique_selling_points'] = value
                elif 'categor' in key:
                    business_data['business_categories'] = value
    
    return business_data


def _ensure_required_fields(business_data: Dict[str, Any]) -> Dict[str, str]:
    """Ensure all required fields are present with intelligent fallback values."""
    
    # Get business name for context
    business_name = business_data.get('business_name', 'Unknown Company')
    
    # Intelligent fallback values based on available data
    fallbacks = {
        'business_name': business_name,
        'business_description': f'{business_name} is a company that provides services and solutions to meet client needs.',
        'vision': f'To be a leading provider of innovative solutions and exceptional service in our industry.',
        'mission': f'To deliver high-quality solutions and create value for our clients through expertise and dedication.',
        'unique_selling_points': 'Professional expertise, quality service, client-focused approach',
        'business_categories': 'Professional Services, Business Solutions'
    }
    
    # Apply intelligent fallbacks
    for field, fallback_value in fallbacks.items():
        if field not in business_data or not business_data[field] or str(business_data[field]).strip() == '':
            business_data[field] = fallback_value
        elif 'not specified' in str(business_data[field]).lower() or 'not found' in str(business_data[field]).lower():
            business_data[field] = fallback_value
    
    return business_data


def _fallback_business_extraction(content: str, urls: List[str]) -> Dict[str, str]:
    """Enhanced fallback business extraction when AI processing fails."""
    import re
    
    # Clean the content first
    content = re.sub(r'<[^>]+>', '', content)  # Remove HTML tags
    content = re.sub(r'https?://[^\s]+', '', content)  # Remove URLs
    content = re.sub(r'[^\w\s.,!?-]', ' ', content)  # Remove special characters except basic punctuation
    content = re.sub(r'\s+', ' ', content)  # Normalize whitespace
    
    # Extract business name
    business_name = "Unknown Company"
    lines = content.split('\\n')
    if len(lines) == 1:
        lines = content.split('\n')
    
    # Look for company name in first few lines or titles
    for line in lines[:15]:
        line = line.strip()
        if len(line) > 5 and len(line) < 100 and not line.startswith(('http', 'www', '©', 'All rights')):
            # Skip common non-company name patterns
            if not any(skip in line.lower() for skip in ['home', 'about', 'contact', 'services', 'menu', 'login', 'sign', 'navigation', 'footer']):
                # Clean the business name
                business_name = re.sub(r'[^\w\s&-]', '', line).strip()
                if len(business_name) > 3:
                    break
    
    # Extract business description from content
    business_description = f"{business_name} is a professional company providing quality services and solutions to clients."
    
    # Look for description patterns
    desc_patterns = [
        r'we are (.+?)(?:\.|,|$)',
        r'our company (.+?)(?:\.|,|$)',
        r'we provide (.+?)(?:\.|,|$)',
        r'we specialize in (.+?)(?:\.|,|$)',
        r'we offer (.+?)(?:\.|,|$)',
        r'we develop (.+?)(?:\.|,|$)',
        r'we create (.+?)(?:\.|,|$)'
    ]
    
    for pattern in desc_patterns:
        match = re.search(pattern, content, re.IGNORECASE)
        if match:
            desc = match.group(1).strip()
            # Clean the description
            desc = re.sub(r'[^\w\s.,!?-]', ' ', desc)
            desc = re.sub(r'\s+', ' ', desc).strip()
            if len(desc) > 20 and len(desc) < 200:
                business_description = f"{business_name} {desc.lower()}"
                break
    
    # Extract vision and mission using keyword patterns
    vision = f"To be a leading provider of innovative solutions and exceptional service in our industry"
    mission = f"To deliver high-quality solutions and create value for our clients through expertise and dedication"
    
    # Look for vision patterns
    vision_patterns = [
        r'our vision[:\s]+(.+?)(?:\.|$)',
        r'we envision[:\s]+(.+?)(?:\.|$)',
        r'we strive to[:\s]+(.+?)(?:\.|$)',
        r'we aim to[:\s]+(.+?)(?:\.|$)',
        r'our goal is to[:\s]+(.+?)(?:\.|$)'
    ]
    
    for pattern in vision_patterns:
        match = re.search(pattern, content, re.IGNORECASE)
        if match:
            vision_text = match.group(1).strip()
            # Clean the vision
            vision_text = re.sub(r'[^\w\s.,!?-]', ' ', vision_text)
            vision_text = re.sub(r'\s+', ' ', vision_text).strip()
            if len(vision_text) > 10 and len(vision_text) < 150:
                vision = vision_text
                break
    
    # Look for mission patterns
    mission_patterns = [
        r'our mission[:\s]+(.+?)(?:\.|$)',
        r'we are committed to[:\s]+(.+?)(?:\.|$)',
        r'our purpose is[:\s]+(.+?)(?:\.|$)',
        r'we exist to[:\s]+(.+?)(?:\.|$)',
        r'we are dedicated to[:\s]+(.+?)(?:\.|$)'
    ]
    
    for pattern in mission_patterns:
        match = re.search(pattern, content, re.IGNORECASE)
        if match:
            mission_text = match.group(1).strip()
            # Clean the mission
            mission_text = re.sub(r'[^\w\s.,!?-]', ' ', mission_text)
            mission_text = re.sub(r'\s+', ' ', mission_text).strip()
            if len(mission_text) > 10 and len(mission_text) < 150:
                mission = mission_text
                break
    
    # Extract unique selling points
    unique_selling_points = "Professional expertise, Quality service, Client-focused approach"
    
    # Look for USP patterns
    usp_keywords = ['expertise', 'experience', 'quality', 'innovation', 'reliable', 'professional', 'customized', 'proven', 'expert', 'skilled', 'advanced']
    found_usps = []
    
    for keyword in usp_keywords:
        if keyword in content.lower():
            # Find the sentence containing this keyword
            sentences = re.split(r'[.!?]+', content)
            for sentence in sentences:
                if keyword in sentence.lower() and len(sentence.strip()) > 10:
                    # Clean the sentence
                    clean_sentence = re.sub(r'[^\w\s.,!?-]', ' ', sentence)
                    clean_sentence = re.sub(r'\s+', ' ', clean_sentence).strip()
                    if len(clean_sentence) > 15 and len(clean_sentence) < 100:
                        found_usps.append(clean_sentence)
                        break
    
    if found_usps:
        # Clean and format the USPs
        clean_usps = []
        for usp in found_usps[:3]:
            # Extract key phrases
            if 'expert' in usp.lower():
                clean_usps.append("Expert team and expertise")
            elif 'quality' in usp.lower():
                clean_usps.append("High-quality solutions")
            elif 'innovation' in usp.lower():
                clean_usps.append("Innovative approach")
            elif 'experience' in usp.lower():
                clean_usps.append("Proven experience")
            else:
                clean_usps.append(usp[:50] + "..." if len(usp) > 50 else usp)
        
        unique_selling_points = ", ".join(clean_usps)
    
    # Extract business categories
    business_categories = "Professional Services, Technology Solutions"
    
    # Look for service/industry keywords
    category_keywords = {
        'software': 'Software Development',
        'web': 'Web Development', 
        'mobile': 'Mobile App Development',
        'ai': 'AI Development',
        'artificial intelligence': 'AI Development',
        'blockchain': 'Blockchain Development',
        'consulting': 'Consulting Services',
        'design': 'Design Services',
        'marketing': 'Marketing Services',
        'technology': 'Technology Solutions',
        'development': 'Development Services',
        'programming': 'Programming Services',
        'app': 'App Development',
        'digital': 'Digital Solutions'
    }
    
    found_categories = []
    for keyword, category in category_keywords.items():
        if keyword in content.lower():
            found_categories.append(category)
    
    # Remove duplicates and limit to 5 categories
    found_categories = list(dict.fromkeys(found_categories))[:5]
    
    if found_categories:
        business_categories = ", ".join(found_categories)
    
    return {
        "business_name": business_name,
        "business_description": business_description,
        "vision": vision,
        "mission": mission,
        "unique_selling_points": unique_selling_points,
        "business_categories": business_categories,
        "sources": urls
    }

