from pydantic import BaseModel
from typing import Optional

class ReplySendRequest(BaseModel):
    subject: Optional[str] = "Re: Partnership Opportunity"
    body: str
    status: Optional[str] = "Contacted"
