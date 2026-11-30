from pathlib import Path
import os, shutil, csv, io
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    executable=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')
    browser=p.chromium.launch(**({'executable_path':executable} if executable else {}),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1360,'height':900},offline=True)
    errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
    root=Path(__file__).resolve().parent
    screenshots=Path(os.environ.get('ALGORITHM_LAB_SCREENSHOTS',str(root/'test_artifacts')))
    screenshots.mkdir(parents=True,exist_ok=True)
    html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+(root/'style.css').read_text()+'</style>').replace('<script src="engine.js"></script><script src="app.js"></script>','<script>'+(root/'engine.js').read_text()+'</script><script>'+(root/'app.js').read_text()+'</script>')
    assert html == (root/'AlgorithmLab.html').read_text(), 'Build differs from source'
    page.set_content(html)
    assert 'Начално състояние' in page.locator('#panels').inner_text()
    page.locator('#next').click(); assert 'Умножаваме по 1' in page.locator('#panels').inner_text()
    page.locator('#prev').click(); assert 'Начално състояние' in page.locator('#panels').inner_text()
    page.locator('#n').fill('0'); page.locator('#start').click(); page.locator('#next').click(); page.locator('#next').click(); assert 'Резултат: 1' in page.locator('#panels').inner_text()
    page.locator('[data-mode=compare]').click();page.locator('#family').select_option('fib');page.locator('#second').select_option('fibMemo');assert page.locator('#panels article').count()==2
    page.locator('#seek').fill(page.locator('#seek').get_attribute('max')); assert 'Резултат: 21' in page.locator('#panels').inner_text()
    page.locator('#reset').click();page.locator('#speed').fill('150');page.locator('#play').click();page.wait_for_timeout(350);assert int(page.locator('#seek').input_value())>=1;page.locator('#play').click()
    page.locator('#family').select_option('search');page.locator('#arr').fill('3,1,2');page.locator('#start').click();assert 'сортиран' in page.locator('#error').inner_text()
    page.locator('#arr').fill('2,4,6,8,10,12,14');page.locator('#start').click();page.locator('#seek').fill(page.locator('#seek').get_attribute('max'));assert page.locator('.cell.found').count()==2
    page.screenshot(path=str(screenshots/'search-preview.png'),full_page=True)
    page.locator('[data-mode=bench]').click();page.locator('#measure').click();page.locator('.benchrow').first.wait_for(timeout=15000);assert page.locator('.benchrow').count()==2
    page.locator('[data-mode=theory]').click();assert page.locator('#theoryTable tbody tr').count()==10
    page.locator('[data-mode=visual]').click();page.locator('#family').select_option('sort')
    assert page.locator('.sortslot').count()==8
    page.locator('#next').click();assert page.locator('.sortslot.compare').count()==2
    page.locator('#seek').fill(page.locator('#seek').get_attribute('max'));assert '[-3, -1, 0, 2, 5, 5, 7, 9]' in page.locator('.finalarray').inner_text();assert page.locator('.sortslot.sorted').count()==8
    page.locator('#prev').click();assert page.locator('.finalarray').count()==0
    page.locator('[data-mode=compare]').click();page.locator('#second').select_option('merge');page.locator('[data-preset=reverse]').click();assert page.locator('#panels article').count()==2
    page.locator('#seek').fill(page.locator('#seek').get_attribute('max'));assert page.locator('.finalarray').count()==2;assert all('[1, 2, 3, 4, 5, 6, 7, 8, 9]' in x for x in page.locator('.finalarray').all_inner_texts())
    page.locator('#reset').click();page.locator('#speed').fill('150');page.locator('#play').click();page.wait_for_timeout(350);assert int(page.locator('#seek').input_value())>=1;page.locator('#play').click()
    page.locator('[data-preset=duplicates]').click();page.locator('#seek').fill(page.locator('#seek').get_attribute('max'));assert all('[0, 1, 1, 2, 2, 4, 4, 4]' in x for x in page.locator('.finalarray').all_inner_texts())
    page.locator('[data-preset=sample]').click();page.locator('#seek').fill('20');page.screenshot(path=str(screenshots/'preview.png'),full_page=True)
    page.locator('#arr').fill('1.5, 2');page.locator('#start').click();assert not page.locator('#error').is_hidden()
    page.locator('#arr').fill('');page.locator('#start').click();page.locator('#seek').fill(page.locator('#seek').get_attribute('max'));assert all('[]' in x for x in page.locator('.finalarray').all_inner_texts())
    page.locator('[data-preset=sample]').click();page.locator('[data-mode=bench]').click();page.locator('#measure').click();page.locator('.benchrow').first.wait_for(timeout=15000);assert page.locator('.benchrow').count()==2;assert 'Сравнения:' in page.locator('.benchrow').first.inner_text()
    page.set_viewport_size({'width':390,'height':844});page.locator('[data-mode=visual]').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('#family').select_option('sort');page.locator('[data-preset=random]').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('#arr').fill('4,3,2,1');assert page.locator('#inputNotice').is_visible();assert page.locator('#next').is_disabled();assert page.locator('#panels article').count()==0
    page.locator('#start').click();assert page.locator('#inputNotice').is_hidden();page.locator('h1').click();page.keyboard.press('ArrowRight');assert page.locator('#seek').input_value()=='1';page.keyboard.press('ArrowLeft');assert page.locator('#seek').input_value()=='0'
    page.locator('[data-mode=bench]').click();page.locator('#measure').click();page.locator('.benchrow').first.wait_for(timeout=15000)
    assert 'в ред на измерване' in page.locator('#benchResult').inner_text();assert page.locator('#exportBench').is_enabled()
    with page.expect_download() as download: page.locator('#exportBench').click()
    records=list(csv.DictReader(io.StringIO(download.value.path().read_text())));assert len(records)==14;assert {int(r['round']) for r in records}==set(range(1,8));assert all(float(r['microseconds_per_call'])>=0 for r in records)
    page.locator('#arr').fill('1,2,3');assert page.locator('#exportBench').is_disabled()
    page.set_viewport_size({'width':320,'height':800});page.locator('[data-mode=visual]').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('[data-mode=theory]').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors,errors
    print('PASS: offline Chromium, navigation, steps, rewind, seek, autoplay, input validation, comparison, benchmark, theory, narrow viewport; no JS errors')
    browser.close()
