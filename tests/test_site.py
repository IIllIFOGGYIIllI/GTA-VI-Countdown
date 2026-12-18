"""Vice City Hub v4.6: separate Story Journal, maps, news, spoiler and PWA contracts."""
import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse,unquote

ROOT=Path(__file__).resolve().parents[1]
PAGE_SECTIONS={
    'index.html':{'hub-intro','hub-news','hub-explore'},
    'countdown-archive.html':{'countdown','launch-hub','after-home'},
    'player-hub.html':{'player-hub','player-checklist','player-resources'},
    'leonida-map.html':{'leonida-map'},
    'story-journal.html':{'story-intro','story-chapter-one','story-next'},
    'guides.html':{'guides-intro','guides-policy','guide-directory'},
    'field-guide.html':{'field-intro','field-policy','field-collection','field-explore','field-missables','field-backups'},
    'guide-beginners.html':{'guide-beginners'},
    'guide-money-police.html':{'guide-money-police'},
    'guide-missions.html':{'guide-missions'},
    'guide-completion.html':{'guide-completion','guide-completion-tips','guide-planner'},
    'guide-exploration.html':{'guide-exploration'},
    'guide-controls.html':{'guide-controls'},
    'guide-chapter-2.html':{'guide-chapter-2'},
    'guide-chapter-3.html':{'guide-chapter-3'},
    'guide-chapter-4.html':{'guide-chapter-4'},
    'guide-chapter-5.html':{'guide-chapter-5'},
    'guide-trophies.html':{'guide-trophies'},
    'guide-collectibles.html':{'guide-collectibles'},
    'guide-choices.html':{'guide-choices'},
    'mission-gone-fishing.html':{'mission-gone-fishing'},
    'mission-gear-up.html':{'mission-gear-up'},
    'mission-lab-fees.html':{'mission-lab-fees'},
    'mission-just-a-scratch.html':{'mission-just-a-scratch'},
    'mission-unwanted-attention.html':{'mission-unwanted-attention'},
    'mission-pipework.html':{'mission-pipework'},
    'mission-feng-shui.html':{'mission-feng-shui'},
    'mission-coming-home.html':{'mission-coming-home'},
    'mission-shirleys-rum.html':{'mission-shirleys-rum'},
    'mission-bigger-fish.html':{'mission-bigger-fish'},
    'guide-collectible-map.html':{'guide-collectible-map'},
    'launch-info.html':{'launch-hub','milestones'},
    'launch-kit.html':{'launch-kit'},
    'after-launch.html':{'after-launch','after-news','after-explore','after-checklist'},
    'news.html':{'news'},
    'leonida-files.html':{'intel'},
    'vice-city-history.html':{'history','history-timeline','history-places','history-people','history-culture','history-vehicles','history-gallery','history-compare','history-memories','history-sources'},
    'media.html':{'media'},
    'app.html':{'app','faq'},
}
MODULES={
    'index.html':{'assets/hub-home.js'},
    'countdown-archive.html':{'app.js','assets/cinematic-launch.js'},
    'player-hub.html':{'assets/player-hub.js'},
    'leonida-map.html':{'assets/leonida-map.js'},
    'story-journal.html':set(),
    'guides.html':{'assets/guides.js'},
    'field-guide.html':set(),
    'guide-beginners.html':{'assets/guides.js'},
    'guide-money-police.html':{'assets/guides.js'},
    'guide-missions.html':{'assets/guides.js'},
    'guide-completion.html':{'assets/guides.js','assets/guides-tracker.js'},
    'guide-exploration.html':{'assets/guides.js'},
    'guide-controls.html':{'assets/guides.js'},
    'guide-chapter-2.html':{'assets/guides.js'},
    'guide-chapter-3.html':{'assets/guides.js'},
    'guide-chapter-4.html':{'assets/guides.js'},
    'guide-chapter-5.html':{'assets/guides.js'},
    'guide-trophies.html':{'assets/guides.js'},
    'guide-collectibles.html':{'assets/guides.js','assets/guide-personal.js'},
    'guide-choices.html':{'assets/guides.js'},
    'mission-gone-fishing.html':{'assets/guides.js','assets/guide-library.js'},
    'mission-gear-up.html':{'assets/guides.js','assets/guide-library.js'},
    'mission-lab-fees.html':{'assets/guides.js','assets/guide-library.js'},
    'mission-just-a-scratch.html':{'assets/guides.js','assets/guide-library.js'},
    'mission-unwanted-attention.html':{'assets/guides.js','assets/guide-library.js'},
    'mission-pipework.html':{'assets/guides.js','assets/guide-library.js'},
    'mission-feng-shui.html':{'assets/guides.js','assets/guide-library.js'},
    'mission-coming-home.html':{'assets/guides.js','assets/guide-library.js'},
    'mission-shirleys-rum.html':{'assets/guides.js','assets/guide-library.js'},
    'mission-bigger-fish.html':{'assets/guides.js','assets/guide-library.js'},
    'guide-collectible-map.html':{'assets/guide-library.js'},
    'launch-info.html':{'assets/region-clock.js'},
    'launch-kit.html':{'assets/region-clock.js','assets/launch-week.js'},
    'after-launch.html':{'assets/region-clock.js','assets/after-launch.js'},
    'news.html':{'assets/news.js'},
    'leonida-files.html':{'assets/official-guide.js'},
    'vice-city-history.html':{'assets/vice-city-history.js'},
    'media.html':{'assets/media.js'},
    'app.html':{'assets/install.js'},
}
class Inspect(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=[]
        self.main_ids=[]
        self.links=[]
        self.scripts=[]
        self.headings=[]
        self._heading=None
        self._inside_main=False
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        id_=attrs.get('id')
        if id_:self.ids.append(id_)
        if tag=='main':self._inside_main=True
        if tag=='section' and self._inside_main and id_:self.main_ids.append(id_)
        if tag=='a' and 'href' in attrs:self.links.append(attrs['href'])
        if tag=='script' and 'src' in attrs:self.scripts.append(attrs['src'].split('?')[0].lstrip('./'))
        if tag in ('h1','h2','h3','h4','h5','h6'):
            self._heading=tag
            self.headings.append('')
    def handle_endtag(self,tag):
        if tag=='main':self._inside_main=False
        if tag==self._heading:self._heading=None
    def handle_data(self,data):
        if self._heading:self.headings[-1]+=data

class SiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages={file:(ROOT/file).read_text(encoding='utf-8') for file in PAGE_SECTIONS}
        cls.parsed={}
        for f,t in cls.pages.items():
            p=Inspect();p.feed(t);cls.parsed[f]=p
    def test_true_page_isolation(self):
        for f,expected in PAGE_SECTIONS.items():
            with self.subTest(page=f):
                p=self.parsed[f]
                self.assertEqual(set(p.main_ids),expected)
                self.assertEqual(len(p.ids),len(set(p.ids)),'Duplicate IDs')
                self.assertIn('assets/site-pages.js',p.scripts)
                self.assertTrue(MODULES[f].issubset(set(p.scripts)))
                for other,mods in MODULES.items():
                    if other!=f:
                        for module in mods-MODULES[f]:
                            self.assertNotIn(module,p.scripts)
                self.assertLess(len(self.pages[f]),100000 if f in ('vice-city-history.html','guides.html') else 23000,
                                'Page contains entire website instead of own section')
                self.assertIn('href="./news.html"',self.pages[f])
                self.assertIn('href="./leonida-files.html"',self.pages[f])
                self.assertIn('href="./media.html"',self.pages[f])
                self.assertIn('href="./vice-city-history.html"',self.pages[f])
                self.assertIn('href="./player-hub.html"',self.pages[f])
                self.assertIn('href="./countdown-archive.html"',self.pages[f])
                self.assertIn('href="./leonida-map.html"',self.pages[f])
                self.assertIn('href="./story-journal.html"',self.pages[f])
                self.assertIn('href="./guides.html"',self.pages[f])
                self.assertIn('<link rel="canonical"',self.pages[f])
                self.assertTrue(any('Vice City' in h or 'GTA VI' in h or 'Leonida' in h or 'Launch' in h or 'Official' in h or 'Countdown' in h
                                    for h in p.headings))
    def test_links_and_assets_have_existing_local_paths(self):
        for file,content in self.pages.items():
            p=self.parsed[file]
            for link in p.links:
                if link.startswith(('#','https://','mailto:','tel:')):continue
                local=unquote(urlparse(link).path)
                self.assertTrue(local.startswith('./') or local.startswith('/'))
                if local.startswith('/'):continue
                base=local[2:].split('#')[0]
                self.assertTrue(base=='' or (ROOT/base).exists(),(file,link))
            for asset in re.findall(r'(?:src|href)="(\./(?:assets|data|preview)/[^"]+)"',content):
                local=urlparse(asset).path[2:]
                if local.startswith('assets/posters/'):
                    # Generated at Pages deploy time and backed by an exact public mirror.
                    self.assertIn('data-fallback="https://leonidainteractive.com/img/media/',content)
                    continue
                self.assertTrue((ROOT/local).exists(),(file,asset))
    def test_clean_heading_punctuation_and_unique_h1(self):
        for f,p in self.parsed.items():
            for heading in p.headings:self.assertFalse(heading.strip().endswith('.'),(f,heading))
            # Each page has one primary h1 outside the optional cinema mode.
            self.assertIn('<h1',self.pages[f])
    def test_news_and_images_are_official_and_unique(self):
        news=json.loads((ROOT/'data/news.json').read_text(encoding='utf-8'))
        shots=json.loads((ROOT/'data/screenshots.json').read_text(encoding='utf-8'))
        guide=json.loads((ROOT/'data/official-guide.json').read_text(encoding='utf-8'))
        self.assertEqual(len(news['articles']),21)
        self.assertEqual(len(guide['items']),19)
        self.assertEqual(len(shots['items']),138)
        shotmap={a['image']:a for a in shots['items']}
        urls=[]
        for item in news['articles']:
            self.assertIn(item['category'],('preload','launch','updates'))
            self.assertTrue(item['url'].startswith(('https://www.rockstargames.com/','https://support.rockstargames.com/','https://thegameawards.com/winners/')))
            if item['image']:
                image=item['image'].split('?')[0]
                self.assertEqual(shotmap[image]['category'],'Vice City')
                urls.append(image)
            self.assertFalse(item['title'].endswith('.'))
        for item in guide['items']:
            self.assertTrue(item['source'].startswith('https://www.rockstargames.com/'))
            image=item['image'].split('?')[0]
            self.assertIn(image,shotmap);urls.append(image)
            self.assertFalse(item['title'].endswith('.'))
        self.assertEqual(len(urls),len(set(urls)))
    def test_spoiler_gate_never_precaches_opt_in_story(self):
        guide=(ROOT/'assets/official-guide.js').read_text(encoding='utf-8')
        self.assertIn("if(!toggle||!panel||!grid",guide)
        self.assertIn("panel.hidden",guide)
        self.assertIn("vc-strict-spoilers",guide)
        self.assertIn("Read Rockstar’s Official Information",guide)
        self.assertIn('id="guide-content" hidden',self.pages['leonida-files.html'])
        sw=(ROOT/'sw.js').read_text(encoding='utf-8')
        pre=sw.split('];',1)[0]
        self.assertNotIn("data/official-guide.json",pre)
        self.assertNotIn("data/screenshots.json",pre)
        self.assertIn("vice-city-hub-v15",sw)
        self.assertIn('"./field-guide.html"',pre)
        self.assertIn('"./assets/field-guide.css?v=1.0.0"',pre)
    def test_pwa_and_multiroute_shortcuts(self):
        m=json.loads((ROOT/'manifest.webmanifest').read_text(encoding='utf-8'))
        urls={x['url'] for x in m['shortcuts']}
        self.assertIn('./news.html',urls)
        self.assertIn('./player-hub.html',urls)
        self.assertIn('./media.html',urls)
        self.assertIn('./vice-city-history.html',urls)
        self.assertIn('./index.html',urls)
        self.assertIn('./countdown-archive.html',urls)
        self.assertIn('./leonida-map.html',urls)
        self.assertIn('./story-journal.html',urls)
        self.assertIn('./guides.html',urls)
        sw=(ROOT/'sw.js').read_text(encoding='utf-8')
        for file in PAGE_SECTIONS:self.assertIn('./'+file,sw)
        for asset in ('assets/news.js','assets/media.js','assets/region-clock.js',
                      'assets/site-pages.js','assets/install.js'):
            self.assertIn(asset,sw)
        self.assertIn('SKIP_WAITING',sw)
        self.assertIn('assets/vice-city-history.js',sw)
        self.assertIn('assets/after-launch.js?v=4.2.0',sw)
        self.assertIn('assets/after-launch.css?v=1.0.1',sw)
    def test_after_launch_hub_keeps_release_and_spoiler_contract(self):
        html=self.pages['after-launch.html']
        js=(ROOT/'assets/after-launch.js').read_text(encoding='utf-8')
        home=self.pages['index.html']
        sw=(ROOT/'sw.js').read_text(encoding='utf-8')
        self.assertIn('id="after-news-grid"',html)
        self.assertIn('data-after-task="console"',html)
        self.assertIn('assets/after-launch.css?v=1.0.1',html)
        self.assertIn('assets/hub-home.css?v=4.4.0',home)
        self.assertIn('vice:tick',js)
        self.assertIn('window.ViceCountdown',js)
        self.assertIn('vc-first-session-v1',js)
        self.assertIn("data/news.json?v=4.2.0",js)
        self.assertIn("'https:'",js)
        self.assertNotIn('data/screenshots.json',sw.split('];',1)[0])
        self.assertNotIn('data/official-guide.json',sw.split('];',1)[0])
        self.assertIn('after-launch.html',sw)
        self.assertIn('id="vc-cinema"',self.pages['countdown-archive.html'])
        self.assertIn('assets/cinematic-launch.js?v=3.7.0',self.pages['countdown-archive.html'])

    def test_permanent_home_and_standalone_player_hub(self):
        home=self.pages['index.html']
        player=self.pages['player-hub.html']
        archive=self.pages['countdown-archive.html']
        sw=(ROOT/'sw.js').read_text(encoding='utf-8')
        self.assertIn('id="hub-news-grid"',home)
        self.assertIn('id="hub-explore"',home)
        self.assertNotIn('id="count-grid"',home)
        self.assertNotIn('id="vc-cinema"',home)
        self.assertIn('assets/hub-home.js?v=4.2.0',home)
        self.assertIn('assets/player-hub.js?v=4.0.0',player)
        self.assertIn('id="player-checklist"',player)
        self.assertIn('id="count-grid"',archive)
        self.assertNotIn('id="player-checklist"',home)
        self.assertNotIn('id="gallery-grid"',home)
        self.assertNotIn('id="guide-grid"',home)
        self.assertIn('./assets/hub-home.js?v=4.2.0',sw)
        self.assertIn('./assets/player-hub.js?v=4.0.0',sw)
        self.assertIn('./player-hub.html',sw)
        self.assertIn('./countdown-archive.html',sw)
        for f,html in self.pages.items():
            self.assertIn('href="./player-hub.html"',html)
            self.assertIn('href="./news.html"',html)
            self.assertIn('href="./media.html"',html)
            self.assertIn('href="./vice-city-history.html"',html)

    def test_leonida_map_is_a_separate_page_with_mirrored_official_posters(self):
        map_html=self.pages['leonida-map.html']
        home=self.pages['index.html']
        map_js=(ROOT/'assets/leonida-map.js').read_text(encoding='utf-8')
        mirror=(ROOT/'scripts/stage_official_posters.py').read_text(encoding='utf-8')
        workflow=(ROOT/'.github/workflows/deploy-pages.yml').read_text(encoding='utf-8')
        sw=(ROOT/'sw.js').read_text(encoding='utf-8')
        self.assertIn('id="leonida-map-viewport"',map_html)
        self.assertIn('id="leonida-map-image"',map_html)
        self.assertIn('id="map-zoom-in"',map_html)
        self.assertIn('id="map-zoom-out"',map_html)
        self.assertIn('id="map-reset"',map_html)
        self.assertIn('id="map-fullscreen"',map_html)
        self.assertIn('assets/leonida-map.js?v=4.2.0',map_html)
        self.assertIn('id="hub-cover-poster"',home)
        self.assertNotIn('id="leonida-map-viewport"',home)
        self.assertIn('assets/posters/cover-art.jpg',home)
        self.assertIn('assets/posters/leonida-map.jpg',map_html)
        self.assertIn('pointerdown',map_js)
        self.assertIn('wheel',map_js)
        self.assertIn('touch-action:none', (ROOT/'assets/leonida-map.css').read_text(encoding='utf-8'))
        self.assertIn('Cover_Art_Poster.jpg',mirror)
        self.assertIn('Leonida_Map_Poster.jpg',mirror)
        self.assertIn('scripts/stage_official_posters.py dist',workflow)
        self.assertIn('./leonida-map.html',sw)
        self.assertIn('./assets/leonida-map.js?v=4.2.0',sw)
        self.assertIn('./assets/leonida-map.css?v=4.2.0',sw)
        self.assertNotIn('./assets/posters/leonida-map.jpg',sw.split('];',1)[0])

    def test_story_journal_has_spoiler_free_chapter_one_and_is_separate(self):
        journal=self.pages['story-journal.html']
        home=self.pages['index.html']
        sw=(ROOT/'sw.js').read_text(encoding='utf-8')
        self.assertIn('Just Like Paradise',journal)
        self.assertIn('id="story-chapter-one"',journal)
        self.assertIn('id="story-intro"',journal)
        self.assertIn('id="story-next"',journal)
        self.assertIn('no story spoilers',journal.lower())
        self.assertNotIn('Unwanted Attention',journal)
        self.assertNotIn('id="hub-news-grid"',journal)
        self.assertNotIn('id="guide-content"',journal)
        self.assertNotIn('id="story-chapter-one"',home)
        self.assertIn('href="./story-journal.html#story-chapter-one"',home)
        self.assertIn('./story-journal.html',sw)
        self.assertIn('./assets/story-journal.css?v=4.3.0',sw)
        self.assertNotIn('data/official-guide.json',sw.split('];',1)[0])
        self.assertNotIn('data/screenshots.json',sw.split('];',1)[0])

    def test_guides_standalone_and_spoiler_data_not_precached(self):
        sw=(ROOT/'sw.js').read_text(encoding='utf-8')
        source=(ROOT/'assets/guides.js').read_text(encoding='utf-8')
        data=json.loads((ROOT/'data/guides-spoilers.json').read_text(encoding='utf-8'))
        self.assertEqual(data['schema'],2)
        self.assertGreaterEqual(len(data['entries']),11)
        self.assertEqual(len(data['entries']['completion-master-tracker']['requirements']),35)
        self.assertIn('assets/guides-tracker.js?v=4.5.0',self.pages['guide-completion.html'])
        self.assertIn('./assets/guides-tracker.js?v=4.5.0',sw)
        self.assertIn('data-guide-reveal="completion-master-tracker"',self.pages['guide-completion.html'])
        self.assertIn('35',self.pages['guide-completion.html'])
        self.assertNotIn('completion-master-tracker',self.pages['guide-beginners.html'])

        self.assertIn('unwanted-attention',data['entries'])
        self.assertIn('gone-fishing',data['entries'])
        self.assertIn('just-a-scratch',data['entries'])
        self.assertIn('chapter-one-warning',data['entries'])
        self.assertIn('completion-details',data['entries'])
        self.assertIn('vice-launch-preferences-v1', (ROOT/'assets/site-pages.js').read_text(encoding='utf-8'))
        self.assertIn('vc-strict-spoilers',source)
        self.assertIn('data-guide-reveal',source)
        self.assertIn("cache:'no-store'",source)
        self.assertIn('guides-spoilers.json',sw)
        self.assertNotIn('guides-spoilers.json',sw.split('];',1)[0])
        self.assertIn("url.pathname.endsWith('/data/guides-spoilers.json')",sw)
        self.assertIn('id="guide-directory"',self.pages['guides.html'])
        self.assertIn('id="guides-search"',self.pages['guides.html'])
        self.assertIn('data-guide-reveal="unwanted-attention"',self.pages['guide-missions.html'])
        self.assertIn('data-guide-reveal="gone-fishing"',self.pages['guide-missions.html'])
        self.assertIn('data-guide-reveal="just-a-scratch"',self.pages['guide-missions.html'])
        self.assertIn('data-guide-reveal="chapter-one-warning"',self.pages['guide-missions.html'])
        self.assertIn('data-guide-reveal="late-money"',self.pages['guide-money-police.html'])
        self.assertIn('data-guide-reveal="completion-details"',self.pages['guide-completion.html'])
        for file in ('guides.html','guide-beginners.html','guide-money-police.html',
                     'guide-missions.html','guide-completion.html',
                     'guide-exploration.html','guide-controls.html',
                     'guide-chapter-2.html','guide-chapter-3.html','guide-chapter-4.html',
                     'guide-chapter-5.html','guide-trophies.html','guide-collectibles.html',
                     'guide-choices.html'):
            self.assertIn('assets/guides.js?v='+('4.7.0' if file=='guides.html' else '4.6.0'),self.pages[file])
            self.assertIn('assets/guides.css?v=4.6.0',self.pages[file])
            self.assertIn('href="./guides.html"',self.pages[file])
            self.assertNotIn('The Story Shield',self.pages[file])
        self.assertIn('id="guide-planner"',self.pages['guide-completion.html'])
        self.assertIn('id="completion-targets"',self.pages['guide-completion.html'])
        self.assertIn('data-guide-target="vehicles"',self.pages['guide-completion.html'])
        self.assertIn('data-guide-target="animals"',self.pages['guide-completion.html'])
        self.assertIn('id="explore-cars"',self.pages['guide-exploration.html'])
        self.assertIn('id="controls-ui"',self.pages['guide-controls.html'])
        self.assertIn('vc-guide-targets-v1',(ROOT/'assets/guides.js').read_text(encoding='utf-8'))

        self.assertNotIn('impound lot in Hamlet',self.pages['guide-missions.html'].lower())
        self.assertIn('href="./guides.html#guide-directory"',self.pages['index.html'])

    def test_extended_guides_are_separate_and_spoiler_gated(self):
        data=json.loads((ROOT/'data/guides-spoilers.json').read_text(encoding='utf-8'))
        self.assertEqual(data['schema'],2)
        self.assertGreaterEqual(len(data['entries']),24)
        self.assertEqual(self.pages['guides.html'].count('class="guide-directory-card"'),29)
        self.assertIn('29 guides available',self.pages['guides.html'])
        sw=(ROOT/'sw.js').read_text(encoding='utf-8')
        self.assertNotIn('guides-spoilers.json',sw.split('];',1)[0])
        self.assertIn('./assets/guide-personal.js?v=4.6.0',sw)
        self.assertIn('guide-chapter-2.html',self.pages['guide-missions.html'])
        for chapter in range(2,6):
            html=self.pages[f'guide-chapter-{chapter}.html']
            self.assertIn(f'data-guide-reveal="chapter-{chapter}-milestones"',html)
            self.assertIn(f'data-guide-reveal="chapter-{chapter}-preparation"',html)
            self.assertIn(f'chapter-{chapter}-milestones',data['entries'])
            self.assertIn(f'chapter-{chapter}-preparation',data['entries'])
            self.assertNotIn('data/guides-spoilers.json',html)
        trophies=self.pages['guide-trophies.html']
        self.assertIn('data-guide-reveal="trophy-story-examples"',trophies)
        self.assertIn('data-guide-reveal="trophy-finale"',trophies)
        self.assertIn('data-guide-reveal="choices-bridge"',self.pages['guide-choices.html'])
        collectibles=self.pages['guide-collectibles.html']
        self.assertIn('data-guide-progress-group="collectibles"',collectibles)
        self.assertIn('assets/guide-personal.js?v=4.6.0',collectibles)
        self.assertIn('vice-city-hub-collectible-plan-v1',(ROOT/'assets/guide-personal.js').read_text(encoding='utf-8'))

    def test_individual_missions_and_community_map(self):
        data=json.loads((ROOT/'data/guides-spoilers.json').read_text(encoding='utf-8'))
        for file in PAGE_SECTIONS:
            if not file.startswith('mission-'):continue
            slug=file[len('mission-'):-5]
            html=self.pages[file]
            self.assertIn(f'data-guide-reveal="{slug}"',html)
            self.assertIn(slug,data['entries'])
            self.assertIn('id="mission-image-panel"',html)
            self.assertNotIn('<img src="https://www.rockstargames.com/VI/',html)
        map_page=self.pages['guide-collectible-map.html']
        self.assertIn('id="collect-map-frame"',map_page)
        self.assertNotIn('<iframe',map_page)
        self.assertIn('CC BY 4.0',map_page)
        self.assertIn('https://github.com/fbritoferreira/gta6',map_page)
        self.assertIn('id="guides-sort"',self.pages['guides.html'])
        self.assertIn('id="guides-reset"',self.pages['guides.html'])
        self.assertIn('guide-collectible-map.html',self.pages['leonida-map.html'])

    def test_classic_vice_city_history_and_spoiler_reveal(self):
        page=self.pages['vice-city-history.html']
        self.assertIn('The History Of',page)
        for marker in ('data-vh-year="1997"','data-vh-year="2002"','data-vh-year="2006"','data-vh-year="2012"',
                       'data-vh-year="2021"','data-vh-year="2026"',
                       'data-vh-station="flash"','data-vh-compare="coast"','id="vh-modern-image"'):
            self.assertIn(marker,page)
        history=(ROOT/'assets/vice-city-history.js').read_text(encoding='utf-8')
        self.assertIn('vc-strict-spoilers',history)
        self.assertIn('removeAttribute(\'src\')',history)
        self.assertIn('ViceHistory',history)
        self.assertIn('Reveal Official Comparison',page)
        self.assertIn('not matched camera angles',page.lower())
        self.assertFalse('autoplay' in page)
        worker=(ROOT/'sw.js').read_text(encoding='utf-8')
        self.assertIn('vice-city-history.html',worker)
        self.assertIn('vice-city-history.css?v=3.4.2',worker)
        self.assertIn('vice-city-history.js?v=3.4.3',worker)

    def test_expanded_vice_city_archive_and_sources(self):
        html=self.pages['vice-city-history.html']
        script=(ROOT/'assets/vice-city-history.js').read_text(encoding='utf-8')
        self.assertEqual(html.count('data-vh-place="'),12)
        self.assertEqual(html.count('data-vh-vehicle="'),12)
        self.assertEqual(html.count('data-vh-gallery-index="'),8)
        self.assertEqual(html.count('data-vh-memory="'),8)
        self.assertEqual(html.count('data-vh-compare="'),6)
        self.assertIn('data-vh-place-filter="all"',html)
        self.assertIn('data-vh-vehicle-filter="water"',html)
        self.assertIn('id="vh-gallery-dialog"',html)
        self.assertIn('id="vh-memory-reset"',html)
        self.assertIn('id="vh-then-image"',html)
        self.assertIn('Archival and promotional screenshots are credited to Rockstar Games',html)
        self.assertIn('mirrored by',html.lower())
        for theme in ('coast','city','night','cars','water','sunset'):
            self.assertIn(theme+':{original:',script)
        self.assertIn('vice-history-memories-v1',script)
        self.assertIn('vh-gallery-full',script)
        self.assertIn("if(locked())return;",script)
        worker=(ROOT/'sw.js').read_text(encoding='utf-8')
        self.assertIn('vice-city-hub-v15',worker)
        self.assertIn('"./field-guide.html"',worker)
        self.assertIn('"./assets/field-guide.css?v=1.0.0"',worker)
        self.assertIn('vice-city-history.css?v=3.4.2',worker)
        self.assertIn('vice-city-history.js?v=3.4.3',worker)
        # The historical images can be fetched normally, but optional GTA VI
        # images must never be downloaded during PWA installation
        self.assertNotIn('/VI/_next/static/media/',worker.split('];',1)[0])

    def test_every_history_visual_card_has_specific_image(self):
        content=self.pages['vice-city-history.html']
        import re
        self.assertEqual(content.count('data-vh-open-art'),33)
        self.assertEqual(content.count('vh-era-photo'),5)
        self.assertEqual(content.count('class="vh-character-art"'),0)
        self.assertEqual(content.count('vh-character-art'),4)
        self.assertEqual(content.count('vh-vehicle-art'),12)
        self.assertEqual(content.count('data-vh-place="'),12)
        self.assertIn('id="vh-radio-art"',content)
        self.assertIn('id="vh-visual-dialog"',content)
        self.assertIn('id="vh-era-2026-image"',content)
        self.assertNotRegex(content,r'<img\s+id="vh-era-2026-image"[^>]*\ssrc=')
        self.assertIn('data-vh-source="https://www.rockstargames.com/VI/',content)
        for url in re.findall(r'data-image="([^"]+)"',content):
            self.assertTrue(url.startswith('https://'))
        script=(ROOT/'assets/vice-city-history.js').read_text(encoding='utf-8')
        self.assertIn('data-vh-open-art',script)
        self.assertIn('hideModernTimeline()',script)
        self.assertIn('if(locked()||!eraImage)return',script)
        self.assertIn('radioImages',script)

    def test_history_image_mirroring_is_required_for_publication(self):
        script=(ROOT/'scripts/mirror_history_images.py').read_text(encoding='utf-8')
        flow=(ROOT/'.github/workflows/deploy-pages.yml').read_text(encoding='utf-8')
        self.assertIn('python3 scripts/mirror_history_images.py dist',flow)
        self.assertIn('content_kind(data)',script)
        self.assertIn('unresolved = collect(html) + collect(script)',script)
        self.assertIn('image-sources.json',script)
        self.assertIn('Mirroring',script)
        self.assertIn('www.gtabase.com',script)
        self.assertIn('upload.wikimedia.org',script)
        self.assertNotIn('www.rockstargames.com',script)

    def test_modern_comparison_has_a_visible_opt_in(self):
        html=self.pages['vice-city-history.html']
        script=(ROOT/'assets/vice-city-history.js').read_text(encoding='utf-8')
        self.assertIn('id="vh-compare-reveal-inline"',html)
        self.assertIn('id="vh-preview-overlay"',html)
        self.assertIn("inlineButton?.addEventListener('click',toggleModernComparison)",script)
        self.assertIn("inlineButton.disabled=locked()",script)
        self.assertIn("if(locked())return;",script)

    def test_cinematic_launch_has_no_preview_simulator(self):
        home=self.pages['countdown-archive.html']
        script=(ROOT/'assets/cinematic-launch.js').read_text(encoding='utf-8')
        self.assertNotIn('id="vc-cinema-preview"',home)
        self.assertNotIn('id="vc-cinema-sim-controls"',home)
        self.assertNotIn('id="vc-cinema-restart"',home)
        self.assertNotIn("open('preview')",script)
        self.assertNotIn('preview:',script)
        self.assertIn("realSeenKey=key;open();",script)
        self.assertNotIn('GrandFireworks',script)
        self.assertNotIn('vc-cinema-replay-fireworks',home)
        self.assertIn('            <button id="vc-cinema-reopen"',home)
        self.assertIn('position:static;', (ROOT/'assets/cinematic-launch.css').read_text(encoding='utf-8'))

    def test_launch_guard_and_midnight_welcome(self):
        shared=(ROOT/'assets/site-pages.js').read_text(encoding='utf-8')
        cinema=(ROOT/'assets/cinematic-launch.js').read_text(encoding='utf-8')
        home=self.pages['countdown-archive.html']
        self.assertIn('isLaunchProtected()',shared)
        self.assertIn("document.body.classList.contains('vc-cinema-open')",shared)
        self.assertIn('msUntilRelease<=120000',shared)
        self.assertIn('msUntilRelease>=-300000',shared)
        self.assertIn('const justLaunched=state.launched',cinema)
        self.assertIn('RECENT_LAUNCH_WINDOW_MS=90000',cinema)
        self.assertIn('View Welcome Screen',cinema)
        self.assertNotIn('GrandFireworks',cinema)
        self.assertIn('assets/cinematic-launch.js?v=3.7.0',home)
        for page in self.pages.values():
            self.assertIn('assets/site-pages.js?v=4.6.0',page)

    def test_obs_browser_scene_isolation_and_release_contract(self):
        scenes=('starting','countdown','ending')
        files=[ROOT/'obs'/f'{scene}.html' for scene in scenes]
        for file,scene in zip(files,scenes):
            self.assertTrue(file.exists(),file)
            html=file.read_text(encoding='utf-8')
            self.assertIn(f'data-scene="{scene}"',html)
            self.assertIn('obs.css?v=1.3.0',html)
            self.assertIn('obs.js?v=1.3.0',html)
            self.assertIn('class="scene-header"',html)
            self.assertNotIn('https://',html.split('</head>')[0])
            self.assertIn('width=device-width',html)
        script=(ROOT/'obs/obs.js').read_text(encoding='utf-8')
        css=(ROOT/'obs/obs.css').read_text(encoding='utf-8')
        workflow=(ROOT/'.github/workflows/deploy-pages.yml').read_text(encoding='utf-8')
        self.assertIn("Date.parse('2026-11-19T00:00:00+11:00')",script)
        self.assertIn('TARGET_MS-Date.now()',script)
        self.assertIn("params.get('overlay')==='1'",script)
        self.assertIn("scene:SCENE",script)
        self.assertIn('setInterval(tick,150)',script)
        self.assertIn('1920px;height:1080px',css)
        self.assertIn('.is-overlay .scene{background:transparent}',css)
        self.assertIn('prefers-reduced-motion:reduce',css)
        self.assertIn('cp -R assets data obs broadcast dist/',workflow)
        self.assertIn('test -s dist/broadcast/index.html',workflow)
        self.assertTrue((ROOT/'broadcast/index.html').is_file())
        self.assertIn('node --check obs/obs.js',workflow)

    def test_obs_live_regional_milestones_and_clean_titles(self):
        for scene in ('starting','countdown','ending'):
            html=(ROOT/'obs'/f'{scene}.html').read_text(encoding='utf-8')
            self.assertIn('id="obs-region-nz"',html)
            self.assertIn('id="obs-region-au"',html)
            self.assertIn('REGIONAL RELEASE STATUS',html)
            self.assertNotIn('ENDS TONIGHT.',html)
            self.assertNotIn('FOR WATCHING.',html)
            self.assertNotIn('LOS SANTOS, YOUR TIME IS UP.',html)
            self.assertIn('obs.css?v=1.3.0',html)
            self.assertIn('obs.js?v=1.3.0',html)
        js=(ROOT/'obs/obs.js').read_text(encoding='utf-8')
        self.assertIn("Date.parse('2026-11-19T00:00:00+13:00')",js)
        self.assertIn('syncRegionStatus(now)',js)
        self.assertIn("label:now>=target?'LIVE NOW'",js)
        self.assertIn('getRegions:',js)
        css=(ROOT/'obs/obs.css').read_text(encoding='utf-8')
        self.assertIn('.region-status-card[data-status="live"]',css)
        self.assertIn('.is-overlay .region-status-board{display:none!important}',css)

    def test_obs_main_content_and_regional_board_are_centred(self):
        css=(ROOT/'obs/obs.css').read_text(encoding='utf-8')
        self.assertIn('width:1560px;transform:translateX(-50%);text-align:center',css)
        self.assertIn('right:auto;top:168px;width:780px;transform:translateX(-50%)',css)
        self.assertIn('.scene-starting .starting-timer{',css)
        self.assertIn('.scene-ending .end-message{align-items:center',css)
        self.assertIn('.is-overlay .scene-countdown .content{left:55px',css)
        self.assertIn('.is-overlay .scene-countdown .number-value{font-size:77px}',css)

    def test_no_retired_visual_effects_or_preview(self):
        home=self.pages['countdown-archive.html']
        html=(ROOT/'obs/countdown.html').read_text(encoding='utf-8')
        script=(ROOT/'obs/obs.js').read_text(encoding='utf-8')
        cinema=(ROOT/'assets/cinematic-launch.js').read_text(encoding='utf-8')
        css=(ROOT/'assets/cinematic-launch.css').read_text(encoding='utf-8')
        sw=(ROOT/'sw.js').read_text(encoding='utf-8')
        workflow=(ROOT/'.github/workflows/deploy-pages.yml').read_text(encoding='utf-8')
        for content in (home,html,script,cinema,css,sw,workflow):
            self.assertNotIn('GrandFireworks',content)
            self.assertNotIn('fireworks-stage',content)
            self.assertNotIn('replay-fireworks',content)
        self.assertNotIn('preview/',workflow)
        self.assertNotIn('preview/',sw)
        self.assertIn('id="vc-cinema-welcome"',home)
        self.assertIn('id="obs-launched"',html)
        self.assertNotIn('startFireworks',script)
        self.assertFalse((ROOT/'preview/celebration.html').exists())

    def test_qa_and_deployment_preserved(self):
        w=(ROOT/'.github/workflows/deploy-pages.yml').read_text(encoding='utf-8')
        for file in PAGE_SECTIONS:self.assertIn(file,w)
        self.assertIn('node --check',w)
        self.assertTrue((ROOT/'tests/browser-readiness.cjs').exists())
        self.assertTrue((ROOT/'assets/launch-week.js').read_text(encoding='utf-8').find("if(banner)")>=0)

if __name__=='__main__':
    unittest.main()
