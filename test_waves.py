import json, tempfile, unittest
from pathlib import Path
from server import Game, CATALOG
from savegame import GameStore

class WaveSettingTests(unittest.TestCase):
    def setUp(self):
        self.g=Game();self.a=self.g.command(dict(action='join',name='A'));self.b=self.g.command(dict(action='join',name='B'))
    def act(self,action,**kw):return self.g.command(dict(action=action,token=self.a['token'],**kw))
    def test_only_host_in_lobby_can_choose_integer(self):
        with self.assertRaises(ValueError):self.g.command(dict(action='waves',token=self.b['token'],count=3))
        for value in (0,21,True,2.5,'3'):
            with self.assertRaises(ValueError):self.act('waves',count=value)
        self.act('waves',count=8);self.assertEqual(self.g.public()['total_waves'],8)
        self.act('start')
        with self.assertRaises(ValueError):self.act('waves',count=2)
    def test_finish_after_selected_number_without_index_errors(self):
        for count in (1,3,8,20):
            self.g.reset();self.act('waves',count=count);self.act('start')
            for wave in range(1,count+1):
                self.act('next');self.assertEqual(self.g.wave,wave);self.assertFalse(self.g.finale)
                self.assertEqual(len(self.g.queue),min(6,wave+1)*2)
                self.g.queue=[];self.g.enemies=[];self.g.tick(.05)
                self.assertEqual(self.g.phase,'won' if wave==count else 'break')
    def test_returners_after_last_selected_wave_get_one_finale(self):
        self.act('waves',count=1);self.act('start');self.act('next');self.g.queue=[];self.g.pending=2;self.g.tick(.05)
        self.assertEqual(self.g.phase,'break');self.act('next');self.assertTrue(self.g.finale);self.assertEqual(self.g.wave,1)
        self.assertEqual([q['kind'] for q in self.g.queue],['party','party'])
        self.g.queue=[];self.g.tick(.05);self.assertEqual(self.g.phase,'won')
    def test_save_compatibility_and_rematch(self):
        self.act('waves',count=12)
        with tempfile.TemporaryDirectory() as folder:
            store=GameStore(Path(folder)/'game.json');self.assertTrue(store.save(self.g));loaded=store.load(Game);self.assertEqual(loaded.total_waves,12)
            blob=json.loads(store.path.read_text(encoding='utf-8'));blob['game'].pop('total_waves');blob['game'].pop('revision');store.path.write_text(json.dumps(blob));self.assertEqual(store.load(Game).total_waves,5)
        self.g.reset();self.assertEqual(self.g.total_waves,12)
    def test_catalog_names_keep_existing_ids(self):
        self.assertEqual(CATALOG['gnome']['name'],'Selbstschussfalle');self.assertEqual(CATALOG['net']['name'],'Zangenfalle');self.assertEqual(CATALOG['bell']['name'],'Schlagfalle')
