import json
import unittest
from datetime import datetime,timedelta,timezone
from unittest.mock import patch
import engine

class TestFoxbit(unittest.TestCase):
 def test_candle_completo_e_aberto(self):
  d=datetime.now(timezone.utc).replace(hour=0,minute=0,second=0,microsecond=0)
  def row(start,price,vol=2):
   a=int(start.timestamp()*1000);return [str(a),'1','2','1',price,str(a+86400000),'1','1',vol,'0','0']
  raw=json.dumps([row(d,'500'),row(d-timedelta(days=1),'400')]).encode(); state={}
  with patch.object(engine,'fetch',return_value=raw):engine.fetch_foxbit(state)
  self.assertEqual(len(state['bitcoin_foxbit']),1)
  self.assertEqual(state['bitcoin_foxbit'][0]['price_brl'],'400')
  self.assertEqual(state['bitcoin_foxbit'][0]['source'],'Foxbit')
 def test_sem_negocios_nao_vira_cotacao(self):
  d=datetime.now(timezone.utc).replace(hour=0,minute=0,second=0,microsecond=0)-timedelta(days=2)
  a=int(d.timestamp()*1000);raw=json.dumps([[str(a),'1','2','1','400',str(a+86400000),'0','0',0,'0','0']]).encode(); state={}
  with patch.object(engine,'fetch',return_value=raw):engine.fetch_foxbit(state)
  self.assertEqual(state['bitcoin_foxbit'],[])
if __name__=='__main__':unittest.main()
