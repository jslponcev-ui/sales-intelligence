from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).parent
out=root/"evidence"
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch()
    context=browser.new_context(viewport={"width":1440,"height":1000},record_video_dir=str(out))
    page=context.new_page()
    page.goto((root/"docs/index.html").as_uri())
    expect(page.locator("#revenue")).to_contain_text("430")
    expect(page.locator("#profit")).to_contain_text("180")
    expect(page.locator("#margin")).to_have_text("41.86%")
    expect(page.locator("#quality")).to_contain_text("3 registros aceptados")
    page.screenshot(path=str(out/"sales-dashboard.png"),full_page=True)
    page.select_option("#store","San Miguel")
    expect(page.locator("#revenue")).to_contain_text("280")
    expect(page.locator("#rows tr")).to_have_count(1)
    with page.expect_download() as event:
        page.click("#download")
    with tempfile.TemporaryDirectory() as temp:
        path=Path(temp)/"report.csv"
        event.value.save_as(path)
        assert "San Miguel" in path.read_text(encoding="utf-8-sig")
        assert "Miraflores" not in path.read_text(encoding="utf-8-sig")
    page.set_input_files("#file",{"name":"test.csv","mimeType":"text/csv","buffer":b"sale_id,store,units,price,unit_cost\nx,Demo,2,10,5\n"})
    expect(page.locator("#revenue")).to_contain_text("20")
    expect(page.locator("#quality")).to_contain_text("1 registros aceptados")
    page.click("#sample")
    expect(page.locator("#revenue")).to_contain_text("430")
    page.wait_for_timeout(1000)
    context.close()
    browser.close()
print("Browser validation passed: sample, filter, download, file upload, reset.")
