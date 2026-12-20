import { OrderUiEvent, OrderUiState, initialUiState, transition } from './order-ui-state';

const run = (events: OrderUiEvent[], from: OrderUiState = initialUiState) =>
  events.reduce(transition, from);

describe('order ui state machine', () => {
  it('編輯 → 儲存 → 儲存完成，回到 viewing', () => {
    expect(
      run([{ type: 'startEdit', total: 1 }, { type: 'changeDraft', total: 2 }, { type: 'save' }]),
    ).toEqual({ kind: 'saving', draftTotal: 2 });
    expect(run([{ type: 'startEdit', total: 1 }, { type: 'save' }, { type: 'saved' }])).toEqual(
      initialUiState,
    );
  });

  it('儲存失敗會回到 editing 並保留草稿', () => {
    expect(run([{ type: 'startEdit', total: 5 }, { type: 'save' }, { type: 'failed' }])).toEqual({
      kind: 'editing',
      draftTotal: 5,
    });
  });

  it('不合法的事件被忽略：編輯中不能要求刪除', () => {
    const editing = run([{ type: 'startEdit', total: 1 }]);
    expect(transition(editing, { type: 'requestDelete' })).toBe(editing);
  });

  it('不合法的事件被忽略：沒有先確認不能直接刪除', () => {
    expect(transition(initialUiState, { type: 'confirmDelete' })).toBe(initialUiState);
  });

  it('刪除流程：確認 → 刪除中 → 已刪除', () => {
    expect(run([{ type: 'requestDelete' }, { type: 'confirmDelete' }, { type: 'deleted' }])).toEqual({
      kind: 'deleted',
    });
  });
});
