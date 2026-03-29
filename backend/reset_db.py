import os
import django
import glob

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.db import connection

# Drop all tables in schema
with connection.cursor() as cursor:
    cursor.execute("""
        DO $$ DECLARE
            r RECORD;
        BEGIN
            FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = current_schema()) LOOP
                EXECUTE 'DROP TABLE IF EXISTS ' || quote_ident(r.tablename) || ' CASCADE';
            END LOOP;
        END $$;
    """)

print("Successfully dropped all tables.")

# Delete migration files
deleted_count = 0
for dirpath, dirnames, filenames in os.walk('.'):
    if 'migrations' in dirpath.split(os.sep):
        for file in filenames:
            if file.endswith('.py') and file != '__init__.py':
                os.remove(os.path.join(dirpath, file))
                deleted_count += 1
                
print(f"Deleted {deleted_count} migration files.")
