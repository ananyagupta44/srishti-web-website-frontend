# Employee Corner API

The public website at `/employees` needs one new anonymous read endpoint. Keep the existing admin list and all employee mutations protected.

## GET /api/employees/public?page=0&size=100

Accept zero-based page and size, up to 100 per page. Return HTTP 200 with a Spring page of approved public profiles, or an array of all published profiles. Return an empty list if none are published.

```json
{
  "content": [
    {
      "id": 42,
      "name": "Example Name",
      "designation": "Chief Executive Officer",
      "department": "Leadership",
      "photoUrl": "https://cdn.example.org/people/42.webp",
      "description": "Public biography approved for the website.",
      "qualifications": "MBA",
      "languages": "English, Hindi"
    }
  ],
  "totalPages": 1,
  "totalElements": 1
}
```

- Select active employees linked to active accounts with approval for public display. Omit unpublished profiles before pagination and counting. Return a stable order across pages, with leadership first and employee ID as a tiebreaker.
- Map the display name from the linked user into the top-level `name`. Use a stable public employee ID. The final two fields are optional strings.
- Return a dedicated public response containing only these fields. Exclude the linked user object, private phone, email, account ID, login role, shift, contract and joining date. Use public biographies and publicly accessible HTTPS photos.
- Confirm anonymous requests can retrieve the list and photos. Confirm an unpublished profile disappears on refresh and the existing admin endpoints remain restricted.
