import sys
import json
import codecs

sys.stdout = codecs.getwriter('utf-8')(sys.stdout.detach())
from ytmusicapi import YTMusic

def test_search(query):
    ytmusic = YTMusic()
    # Search for artist
    results = ytmusic.search(query, filter="artists")
    if not results:
        return {"error": "Artist not found"}
        
    artist_result = results[0]
    artist_id = artist_result.get("browseId")
    
    if not artist_id:
        return {"error": "Browse ID not found"}
        
    # Get artist details
    artist = ytmusic.get_artist(artist_id)
    
    return {
        "search_result": artist_result,
        "artist_details": artist
    }

if __name__ == "__main__":
    query = sys.argv[1] if len(sys.argv) > 1 else "mochix"
    try:
        data = test_search(query)
        print(json.dumps(data, indent=2, ensure_ascii=False))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
