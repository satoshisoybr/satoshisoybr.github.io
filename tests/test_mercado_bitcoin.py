import json
import unittest
from datetime import datetime, timedelta, timezone
from unittest.mock import patch
import engine

class TestMercadoBitcoin(unittest.TestCase):
 def test_completed_candle_and_live_candle(self):
  now=datetime.now(timezone.utc)
  yesterday=datetime(now.year,now.month,now.day,tzinfo=timezone.utc)-timedelta(days=1)
  payload=json.dumps({'t':[int(yesterday.timestamp()),int((yesterday+timedelta(days=1)).timestamp())], 'c':['500000','520000']}).encode()
  state={}
  with patch.object(engine,'fetch',return_value=payload): engine.fetch_mercado_bitcoin(state)
  self.assertEqual(len(state['bitcoin_mercado_bitcoin']),1)
  record=state['bitcoin_mercado_bitcoin'][0]
  self.assertEqual(record['price_brl'],'500000')
  self.assertEqual(record['source'],'Mercado Bitcoin')
  self.assertEqual(record['date'],yesterday.date().isoformat())

 def test_reject_bad_candles(self):
  payload=json.dumps({'t':[1], 'c':['100']}).encode()
  with patch.object(engine,'fetch',return_value=payload):
   with self.assertRaises(ValueError): engine.fetch_mercado_bitcoin({})

if __name__=='__main__': unittest.main()
