import { HttpClient, HttpContext, httpResource } from '@angular/common/http';
import { Component, inject, input, resource, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import * as z from 'zod';
import { SKIP_SPINNER } from './model';

type User = z.infer<typeof UserSchema>;
const UserSchema = z.object({
  name: z.string(),
  id: z.number()
});
@Component({
  selector: 'app-user-page',
  imports: [],
  templateUrl: './user-page.html',
  styleUrl: './user-page.scss',
})
export class UserPage {
  private http = inject(HttpClient);
  readonly id = input.required<number>();
  readonly page = signal(1);

  // (a)
  readonly posts = resource({
    params: () => ({ page: this.page() }),
    loader: ({ params }) => fetch(`/api/posts?page=${params.page}`).then(r => r.json())
  });

  // (b)
  readonly comments = rxResource({
    // request -> params
    params: () => this.id(),
    // loader -> stream; request -> params
    stream: ({ params: id }) => this.http.get<Comment[]>(`/api/users/${id}/comments`)
  });

  // (c) 回傳的 JSON 要經過 zod 驗證，並帶上 HttpContext 讓攔截器略過 loading spinner
  readonly user = httpResource<User>(
    /**
     * 追問answer: 這邊改成傳入一個 arrow function 後，httpResource 會在每次呼叫時重新計算 URL
     這樣可以確保在 id 改變時能夠正確地重新載入使用者資料。
     */
    () => {
      return {
        url: `/api/users/${this.id()}`,
        context: new HttpContext().set(SKIP_SPINNER, true) 
      }
    },
    // 改成傳入方法本身
    { parse: UserSchema.parse }
  );

  refresh() {
    this.user.reload();
  }
}