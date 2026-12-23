from supabase import create_client
from backend.config import Config


def get_supabase_client(access_token=None):
    if not Config.SUPABASE_URL or not Config.SUPABASE_KEY:
        raise RuntimeError("Supabase credentials are missing.")

    client = create_client(
        Config.SUPABASE_URL,
        Config.SUPABASE_KEY
    )

    if access_token:
        client.postgrest.auth(access_token)

    return client