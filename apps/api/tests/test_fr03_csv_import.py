"""FR-03 / UC-03 unit tests: Bulk Creator CSV Import, Schema Validation, First-10-Row Preview, Handle Deduplication & Audit Logging."""

import asyncio
import io
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException, UploadFile

from app.routers.admin import confirm_creator_csv_import, preview_creator_csv_import
from app.services.csv_import import SAMPLE_CSV_TEMPLATE, normalize_handle, parse_and_validate_csv


class _FakeRowsResult:
    def __init__(self, rows):
        self._rows = rows

    def all(self):
        return list(self._rows)


class _FakeAsyncDB:
    def __init__(self, existing_rows=None):
        self._existing_rows = existing_rows or []
        self.inserted_objects = []
        self.committed = False

    async def execute(self, _query):
        return _FakeRowsResult(self._existing_rows)

    def add_all(self, objs):
        self.inserted_objects.extend(objs)

    async def commit(self):
        self.committed = True


def _fake_request():
    return SimpleNamespace(client=SimpleNamespace(host="127.0.0.1"))


def _make_upload(filename: str, content: str) -> UploadFile:
    return UploadFile(filename=filename, file=io.BytesIO(content.encode("utf-8")))


class TestFR03CsvImport(unittest.TestCase):
    def test_valid_multi_platform_csv_and_10_row_preview_cap(self):
        lines = ["handle,name,platform,niche,followers,engagement_rate,country,email"]
        platforms = ["YouTube", "Instagram", "TikTok"]
        for i in range(15):
            plat = platforms[i % 3]
            lines.append(f"@creator_{i},Creator {i},{plat},Tech,{10000 + i * 500},5.5,United States,c{i}@example.com")
        raw = "\n".join(lines).encode("utf-8")

        res = parse_and_validate_csv(raw, existing_keys=set(), filename="bulk15.csv")
        self.assertTrue(res["valid"])
        self.assertEqual(res["total_rows"], 15)
        self.assertEqual(res["valid_rows"], 15)
        self.assertEqual(res["duplicate_rows"], 0)
        self.assertEqual(res["invalid_rows"], 0)
        self.assertEqual(len(res["preview_rows"]), 10)  # UC-03 Action 2: preview first 10 rows
        self.assertEqual(len(res["valid_records"]), 15)

    def test_missing_mandatory_columns_aborts_and_highlights_fields(self):
        csv_text = "name,email,followers\nAmina,amina@test.com,10000\n"
        res = parse_and_validate_csv(csv_text.encode("utf-8"), filename="bad_schema.csv")
        self.assertFalse(res["valid"])
        self.assertIn("handle", res["missing_columns"])
        self.assertIn("platform", res["missing_columns"])
        self.assertNotIn("name", res["missing_columns"])

    def test_handle_deduplication_in_file_and_against_db(self):
        csv_text = (
            "handle,name,platform,followers,engagement_rate\n"
            "@TechWithAmina,Amina Noor,YouTube,145000,6.4\n"
            "techwithamina,Amina Duplicate In File,youtube,145000,6.4\n"
            "@ExistingCreator,Already In DB,Instagram,50000,4.2\n"
            "@FreshTikTok,Omar,TikTok,210000,7.8\n"
        )
        existing = {("instagram", normalize_handle("@existingcreator"))}
        res = parse_and_validate_csv(csv_text.encode("utf-8"), existing_keys=existing)

        self.assertTrue(res["valid"])
        self.assertEqual(res["total_rows"], 4)
        self.assertEqual(res["valid_rows"], 2)
        self.assertEqual(res["duplicate_rows"], 2)
        self.assertEqual(res["preview_rows"][0]["status"], "valid")
        self.assertEqual(res["preview_rows"][1]["status"], "duplicate")
        self.assertEqual(res["preview_rows"][2]["status"], "duplicate")
        self.assertEqual(res["preview_rows"][3]["status"], "valid")

    def test_invalid_platform_and_numeric_values_flagged(self):
        csv_text = (
            "handle,name,platform,followers,engagement_rate,email\n"
            "@badplat,User One,Twitter,10000,5.0,ok@test.com\n"
            "@badnum,User Two,YouTube,notanumber,5.0,ok@test.com\n"
            "@goodnoemail,User Three,TikTok,25K,6.5%,\n"
        )
        res = parse_and_validate_csv(csv_text.encode("utf-8"))
        self.assertTrue(res["valid"])
        self.assertEqual(res["valid_rows"], 1)
        self.assertEqual(res["invalid_rows"], 2)
        self.assertEqual(res["preview_rows"][0]["status"], "invalid")
        self.assertIn("Unsupported platform", res["preview_rows"][0]["error"])
        self.assertEqual(res["preview_rows"][1]["status"], "invalid")
        self.assertEqual(res["preview_rows"][2]["status"], "valid")
        self.assertEqual(res["valid_records"][0]["followers"], 25000)
        self.assertIsNone(res["valid_records"][0]["email"])

    def test_preview_and_confirm_endpoints_persist_and_audit(self):
        admin = SimpleNamespace(id=1, email="admin@creatorpulse.ai", role="admin", is_active=True)
        db = _FakeAsyncDB(existing_rows=[("youtube", "@techwithamina")])

        preview_file = _make_upload("sample.csv", SAMPLE_CSV_TEMPLATE)
        preview_res = asyncio.run(preview_creator_csv_import(admin, preview_file, db))
        self.assertTrue(preview_res.valid)
        self.assertEqual(preview_res.total_rows, 5)
        self.assertEqual(preview_res.duplicate_rows, 1)
        self.assertEqual(preview_res.valid_rows, 4)

        confirm_file = _make_upload("sample.csv", SAMPLE_CSV_TEMPLATE)
        with patch("app.routers.admin.record_audit_log", new=AsyncMock()) as mock_audit:
            confirm_res = asyncio.run(confirm_creator_csv_import(_fake_request(), admin, confirm_file, db))
            self.assertEqual(confirm_res.inserted, 4)
            self.assertEqual(confirm_res.skipped_duplicates, 1)
            self.assertTrue(db.committed)
            self.assertEqual(len(db.inserted_objects), 4)
            mock_audit.assert_awaited_once()
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CSV_IMPORTED")
            self.assertEqual(mock_audit.call_args.kwargs["status"], "success")

    def test_confirm_aborts_400_on_missing_columns(self):
        admin = SimpleNamespace(id=1, email="admin@creatorpulse.ai", role="admin", is_active=True)
        db = _FakeAsyncDB()
        bad_file = _make_upload("missing.csv", "name,email\nSara,sara@test.com\n")
        with patch("app.routers.admin.record_audit_log", new=AsyncMock()) as mock_audit:
            with self.assertRaises(HTTPException) as ctx:
                asyncio.run(confirm_creator_csv_import(_fake_request(), admin, bad_file, db))
            self.assertEqual(ctx.exception.status_code, 400)
            self.assertFalse(db.committed)
            self.assertEqual(mock_audit.call_args.kwargs["action"], "CSV_IMPORTED")
            self.assertEqual(mock_audit.call_args.kwargs["status"], "failure")


if __name__ == "__main__":
    unittest.main()
