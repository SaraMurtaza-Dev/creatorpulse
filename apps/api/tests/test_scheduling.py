import unittest
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
from app.services.scheduling import calculate_scheduled_utc, get_effective_timezone

class TestScheduling(unittest.TestCase):
    
    def test_get_effective_timezone(self):
        # Case 1: Lead has TZ
        tz = get_effective_timezone("America/Los_Angeles", "Europe/London")
        self.assertEqual(tz.key, "America/Los_Angeles")
        
        # Case 2: Lead None, Seq has TZ
        tz = get_effective_timezone(None, "Europe/London")
        self.assertEqual(tz.key, "Europe/London")
        
        # Case 3: Both None (or invalid) -> UTC
        tz = get_effective_timezone(None, "Invalid/Zone")
        self.assertEqual(tz.key, "UTC")

    def test_utc_same_day_within_window(self):
        base = datetime(2023, 1, 1, 10, 0, tzinfo=timezone.utc)
        result = calculate_scheduled_utc(base, ZoneInfo("UTC"), "09:00", "17:00")
        self.assertEqual(base, result)

    def test_utc_same_day_before_window(self):
        base = datetime(2023, 1, 1, 8, 0, tzinfo=timezone.utc)
        result = calculate_scheduled_utc(base, ZoneInfo("UTC"), "09:00", "17:00")
        expected = datetime(2023, 1, 1, 9, 0, tzinfo=timezone.utc)
        self.assertEqual(expected, result)

    def test_utc_same_day_after_window(self):
        base = datetime(2023, 1, 1, 18, 0, tzinfo=timezone.utc)
        result = calculate_scheduled_utc(base, ZoneInfo("UTC"), "09:00", "17:00")
        expected = datetime(2023, 1, 2, 9, 0, tzinfo=timezone.utc)
        self.assertEqual(expected, result)

    def test_timezone_conversion_est(self):
        # Case 1: 15:00 UTC (10:00 NY) -> Inside
        base = datetime(2023, 1, 1, 15, 0, tzinfo=timezone.utc)
        result = calculate_scheduled_utc(base, ZoneInfo("America/New_York"), "09:00", "17:00")
        self.assertEqual(base, result)

        # Case 2: 13:00 UTC (08:00 NY) -> Before -> Move to 09:00 NY (14:00 UTC)
        base = datetime(2023, 1, 1, 13, 0, tzinfo=timezone.utc)
        result = calculate_scheduled_utc(base, ZoneInfo("America/New_York"), "09:00", "17:00")
        expected = datetime(2023, 1, 1, 14, 0, tzinfo=timezone.utc)
        self.assertEqual(expected, result)

        # Case 3: 23:00 UTC (18:00 NY) -> After -> Move to Next Day 09:00 NY (Jan 2 14:00 UTC)
        base = datetime(2023, 1, 1, 23, 0, tzinfo=timezone.utc)
        result = calculate_scheduled_utc(base, ZoneInfo("America/New_York"), "09:00", "17:00")
        expected = datetime(2023, 1, 2, 14, 0, tzinfo=timezone.utc)
        self.assertEqual(expected, result)

    def test_dst_transition_forward(self):
        # DST starts March 12, 2023 2am NY
        base_utc = datetime(2023, 3, 11, 23, 0, tzinfo=timezone.utc) # 18:00 NY
        result = calculate_scheduled_utc(base_utc, ZoneInfo("America/New_York"), "09:00", "17:00")
        
        # Expect: March 12 09:00 NY -> 13:00 UTC (UTC-4)
        expected = datetime(2023, 3, 12, 13, 0, tzinfo=timezone.utc)
        self.assertEqual(expected, result)

    def test_allowed_days_skip_weekend(self):
        # Window: 09:00 - 17:00
        # Feb 3, 2023 is Friday.
        # Friday 18:00 UTC (18:00 local if UTC) -> Move to next valid day Monday.
        base = datetime(2023, 2, 3, 18, 0, tzinfo=timezone.utc)
        # Allowed days: Mon-Fri [0, 1, 2, 3, 4]
        result = calculate_scheduled_utc(base, ZoneInfo("UTC"), "09:00", "17:00", [0, 1, 2, 3, 4])
        
        # Expected: Feb 6, 2023 (Monday) 09:00 UTC
        expected = datetime(2023, 2, 6, 9, 0, tzinfo=timezone.utc)
        self.assertEqual(expected, result)

if __name__ == '__main__':
    unittest.main()
