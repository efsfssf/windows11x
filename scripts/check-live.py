"""Read-only checks against the published PHP host, including OAuth discovery."""
import json
import time
import urllib.request
import urllib.error

ORIGIN = 'https://dandomi.tech'


def fetch(path, payload=None):
    headers = {'Cache-Control': 'no-cache', 'Accept': 'application/json, text/event-stream'}
    data = None
    if payload is not None:
        data = json.dumps(payload).encode()
        headers['Content-Type'] = 'application/json'
    with urllib.request.urlopen(urllib.request.Request(ORIGIN + path, data=data, headers=headers), timeout=25) as response:
        return response.headers, response.read().decode()


for attempt in range(3):
    try:
        headers, context = fetch('/ai-context.php?verify=' + str(time.time_ns()))
        assert 'text/plain' in headers.get('Content-Type', '')
        assert headers.get('Cache-Control') == 'no-store'
        assert headers.get('X-Atlas-Revision', '').isdigit()
        assert 'Версия:' in context and 'get_project_context' in context
        _, raw = fetch('/.well-known/oauth-authorization-server')
        metadata = json.loads(raw)
        assert metadata['issuer'] == ORIGIN
        assert 'S256' in metadata['code_challenge_methods_supported']
        _, raw = fetch('/.well-known/oauth-protected-resource/api/mcp.php')
        assert json.loads(raw)['resource'] == ORIGIN + '/api/mcp.php'
        _, raw = fetch('/api/mcp.php', {'jsonrpc': '2.0', 'id': 1, 'method': 'initialize', 'params': {'protocolVersion': '2025-11-25', 'capabilities': {}, 'clientInfo': {'name': 'deployment-check', 'version': '1'}}})
        assert json.loads(raw)['result']['serverInfo']['name'] == 'windows11x-atlas'
        _, raw = fetch('/api/mcp.php', {'jsonrpc': '2.0', 'id': 2, 'method': 'tools/list'})
        tools = json.loads(raw)['result']['tools']
        assert any(t['name'] == 'add_comment' for t in tools)
        section_tool = next(t for t in tools if t['name'] == 'get_site_section')
        assert 'solutions' in section_tool['inputSchema']['properties']['section']['enum']
        _, raw = fetch('/api/mcp.php', {'jsonrpc': '2.0', 'id': 3, 'method': 'tools/call', 'params': {'name': 'get_site_section', 'arguments': {'section': 'solutions', 'limit': 100}}})
        assert not json.loads(raw)['result'].get('isError')
        _, files_raw = fetch('/api/files.php?action=list')
        files = json.loads(files_raw)
        assert isinstance(files['files'], list) and files['storage']['fileLimitBytes'] == 104857600
        for path in ['/api/tracker.php?action=list', '/api/tracker.php?action=issue&id=unknown', '/api/tracker.php?action=attachment&id=unknown', '/api/users.php']:
            try:
                fetch(path)
                raise AssertionError('Private endpoint accessible to guest: ' + path)
            except urllib.error.HTTPError as error:
                assert error.code == 401, (path, error.code)
        print('PASS: private tracker guest access denied, published artifact catalogue, context revision ' + headers['X-Atlas-Revision'] + ', OAuth discovery, MCP initialize and tools/list')
        break
    except Exception:
        if attempt == 2:
            raise
        time.sleep(5)
