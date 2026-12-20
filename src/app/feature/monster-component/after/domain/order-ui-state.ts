/**
 * ✅ 消除【Smell 4】：用一個明確的狀態取代 12 個 boolean。
 *
 * 文章建議用 enum；在 TypeScript 裡用 discriminated union 更進一步：
 * 每個狀態可以帶自己需要的資料（例如 editing 才有 draftTotal），
 * 「loading 又同時 editing」、「saving 時 dialog 還開著」這類不可能的狀態
 * 在型別上就寫不出來 —— make impossible states impossible.
 *
 * 注意：資料「載入中」不在這裡，那是 resource 的 status，不屬於 UI 互動狀態。
 */
export type OrderUiState =
  | { readonly kind: 'viewing' }
  | { readonly kind: 'editing'; readonly draftTotal: number }
  | { readonly kind: 'saving'; readonly draftTotal: number }
  | { readonly kind: 'confirmingDelete' }
  | { readonly kind: 'deleting' }
  | { readonly kind: 'deleted' };

export type OrderUiEvent =
  | { readonly type: 'startEdit'; readonly total: number }
  | { readonly type: 'changeDraft'; readonly total: number }
  | { readonly type: 'save' }
  | { readonly type: 'saved' }
  | { readonly type: 'cancel' }
  | { readonly type: 'requestDelete' }
  | { readonly type: 'confirmDelete' }
  | { readonly type: 'deleted' }
  | { readonly type: 'failed' };

export const initialUiState: OrderUiState = { kind: 'viewing' };

/**
 * 狀態轉換表：所有「從哪裡可以到哪裡」都寫在這一個 switch 裡。
 * 不合法的事件直接忽略（回傳原狀態），例如 saving 中再按一次 save。
 */
export function transition(state: OrderUiState, event: OrderUiEvent): OrderUiState {
  switch (state.kind) {
    case 'viewing':
      if (event.type === 'startEdit') return { kind: 'editing', draftTotal: event.total };
      if (event.type === 'requestDelete') return { kind: 'confirmingDelete' };
      return state;
    case 'editing':
      if (event.type === 'changeDraft') return { kind: 'editing', draftTotal: event.total };
      if (event.type === 'save') return { kind: 'saving', draftTotal: state.draftTotal };
      if (event.type === 'cancel') return initialUiState;
      return state;
    case 'saving':
      if (event.type === 'saved') return initialUiState;
      if (event.type === 'failed') return { kind: 'editing', draftTotal: state.draftTotal };
      return state;
    case 'confirmingDelete':
      if (event.type === 'confirmDelete') return { kind: 'deleting' };
      if (event.type === 'cancel') return initialUiState;
      return state;
    case 'deleting':
      if (event.type === 'deleted') return { kind: 'deleted' };
      if (event.type === 'failed') return initialUiState;
      return state;
    case 'deleted':
      return state;
  }
}
