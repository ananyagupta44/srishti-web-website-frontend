# Srishti Hospital web: setup

1. npx create-next-app@latest srishti-web --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
2. Copy this folder's app/, components/, lib/, public/logo.png and .env.local.example into the new project (overwrite).
3. cp .env.local.example .env.local and set NEXT_PUBLIC_API_URL
4. npm run dev, then open http://localhost:3000
5. In Spring Boot, allow CORS for http://localhost:3000.

## Doctor photos

The Next.js server stores public doctor photos in `uploads/doctor-photos`. Set
`DOCTOR_PHOTO_DIR` to a persistent writable directory shared by all frontend
instances. Keep this directory across releases and include it in backups.
Uploads require a Node server with persistent storage. Use the public website
address when editing live doctor profiles because the API saves absolute URLs.

New portraits are processed on the frontend server using the CPU version of
ONNX Runtime and [MODNet](https://github.com/ZHKKKe/MODNet). Ship
`models/modnet.onnx` and `models/MODNet-LICENSE.txt` with the app. The model is
the [Xenova ONNX export](https://huggingface.co/Xenova/modnet/blob/main/onnx/model.onnx)
under Apache 2.0 (SHA-256 `07c308cf0fc7e6e8b2065a12ed7fc07e1de8febb7dc7839d7b7f15dd66584df9`).
The server writes only the transparent WebP. Existing photos stay unchanged
until an administrator or receptionist uploads a replacement.
