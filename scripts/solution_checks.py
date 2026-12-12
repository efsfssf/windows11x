"""The handbook uses the same authenticated, revisioned and backed-up writes as the site."""
import copy
import json


def check_solutions(viewer, token, patch, raw_snapshot):
    def check(ok, message):
        if not ok:
            raise AssertionError(message)

    check(json.loads(viewer.tool('get_site_section', {'section': 'solutions'})[1]['text']) == [], 'Initial handbook not empty')
    row = dict(id='test-inf', title='INF не найден', category='drivers', status='investigating',
               environment='NT26100 SS1', symptoms='SetupOpenInfFileW error 2', solution='**Проверить имя**',
               verification='Повторить точную проверку', limitations='Не подтверждено', date='2026-12-12',
               commands=[dict(shell='cmd', code='copy /-Y "source.inf" "published.inf"', note='Тест')], sourceIds=[])
    changes = [{'op': 'add', 'path': '/content/solutions', 'value': [row]}]
    revision = viewer.api('version')[1]['revision']
    check(not viewer.tool('edit_site', {'revision': revision, 'changesJson': json.dumps(changes), 'reason': 'Anonymous'})[0], 'Anonymous handbook write')
    saved = patch(changes)
    check(raw_snapshot(saved['backupId'])['content'].get('solutions', []) == [], 'Handbook before-state absent in backup')
    check(viewer.tool('get_project_context')[1]['content']['solutions'] == [row], 'MCP context omits solutions')
    section = viewer.tool('get_site_section', {'section': 'solutions', 'limit': 100})[1]
    check(section['nextOffset'] == 100, 'Handbook pagination missing')
    patch([{'op': 'replace', 'path': '/content/solutions/0/status', 'value': 'workaround'}])
    for field, invalid in [('title', 'Я' * 161), ('status', 'yes'), ('category', 'other'), ('date', '2026-02-31'), ('solution', ''), ('commands', [dict(shell='bash', code='test', note='')]), ('sourceIds', ['../../etc/passwd'])]:
        revision = viewer.api('version')[1]['revision']
        change = [{'op': 'replace', 'path': '/content/solutions/0/' + field, 'value': invalid}]
        check(not viewer.tool('edit_site', {'revision': revision, 'changesJson': json.dumps(change), 'reason': 'Invalid field'}, token)[0], 'Invalid handbook field: ' + field)
        check(viewer.api('version')[1]['revision'] == revision, 'Rejected handbook write changed revision')
    for rows in [[row, copy.deepcopy(row)], [{**row, 'id': 'test-' + str(i)} for i in range(101)]]:
        revision = viewer.api('version')[1]['revision']
        change = [{'op': 'replace', 'path': '/content/solutions', 'value': rows}]
        check(not viewer.tool('edit_site', {'revision': revision, 'changesJson': json.dumps(change), 'reason': 'Invalid list'}, token)[0], 'Duplicate IDs or oversized handbook accepted')
        check(viewer.api('version')[1]['revision'] == revision, 'Invalid list changed revision')
    deleted = patch([{'op': 'remove', 'path': '/content/solutions/0'}])
    original = raw_snapshot(deleted['backupId'])['content']['solutions'][0]
    check(original['commands'] == row['commands'] and original['status'] == 'workaround', 'Deleted handbook recipe not recoverable')
    patch([{'op': 'add', 'path': '/content/solutions/-', 'value': original}])
    check(json.loads(viewer.tool('get_site_section', {'section': 'solutions'})[1]['text'])[0] == original, 'Individual handbook recovery failed')
    patch([{'op': 'remove', 'path': '/content/solutions'}])
    check(json.loads(viewer.tool('get_site_section', {'section': 'solutions'})[1]['text']) == [], 'Old snapshot without handbook unsupported')
    print('PASS: solution handbook MCP create/read/update/delete/recovery, authentication, pagination, before-state backups and server field limits')
