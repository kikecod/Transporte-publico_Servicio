# Ejemplo de job con APScheduler
from apscheduler.schedulers.background import BackgroundScheduler

def example_job():
    print('Job ejecutado')

scheduler = BackgroundScheduler()
scheduler.add_job(example_job, 'interval', seconds=60)
