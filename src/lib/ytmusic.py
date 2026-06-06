import sys
import json
import codecs
from ytmusicapi import YTMusic

# Force stdout to be utf-8 to avoid charmap errors on Windows
sys.stdout = codecs.getwriter('utf-8')(sys.stdout.detach())

def fetch_artist(query_or_id):
    ytmusic = YTMusic()
    artist_id = query_or_id

    # If it's a search query, find the artist ID first
    if not (artist_id.startswith("UC") or artist_id.startswith("PL") or artist_id.startswith("OL") or artist_id.startswith("VL")):
        results = ytmusic.search(query_or_id, filter="artists")
        if not results:
            return {"error": "Artist not found"}
        artist_id = results[0].get("browseId")
        if not artist_id:
            return {"error": "Browse ID not found"}

    try:
        # If it's a playlist ID
        if artist_id.startswith("PL") or artist_id.startswith("OL") or artist_id.startswith("VL"):
            playlist = ytmusic.get_playlist(artist_id)
            
            thumbnails = playlist.get("thumbnails", [])
            # Fallback to the first track's album thumbnail if available
            if not thumbnails and playlist.get("tracks"):
                thumbnails = playlist["tracks"][0].get("thumbnails", [])

            # mock artist structure so TypeScript doesn't break
            return {"data": {
                "name": playlist.get("title", ""),
                "description": playlist.get("description", ""),
                "thumbnails": thumbnails,
                "songs": {
                    "results": playlist.get("tracks", [])
                }
            }}
            
        # Otherwise, treat as artist/channel
        artist = ytmusic.get_artist(artist_id)
        return {"data": artist}
    except Exception as e:
        return {"error": str(e)}

def fetch_song(video_id):
    ytmusic = YTMusic()
    try:
        song = ytmusic.get_song(video_id)
        # Try to extract description from microformat
        description = ""
        if "microformat" in song and "microformatDataRenderer" in song["microformat"]:
            description = song["microformat"]["microformatDataRenderer"].get("description", "")
            
        return {"data": {
            "description": description,
            "raw": song
        }}
    except Exception as e:
        return {"error": str(e)}

def fetch_album(browse_id):
    ytmusic = YTMusic()
    try:
        album = ytmusic.get_album(browse_id)
        description = album.get("description", "")
        return {"data": {
            "description": description,
            "raw": album
        }}
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No arguments provided"}))
        sys.exit(1)
        
    action = sys.argv[1]
    
    try:
        if action == "--song":
            video_id = sys.argv[2]
            print(json.dumps(fetch_song(video_id), ensure_ascii=False))
        elif action == "--album":
            browse_id = sys.argv[2]
            print(json.dumps(fetch_album(browse_id), ensure_ascii=False))
        else:
            # Default to artist search for backward compatibility
            query = action
            print(json.dumps(fetch_artist(query), ensure_ascii=False))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
