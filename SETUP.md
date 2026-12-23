# Srishti Hospital web: setup

1. npx create-next-app@latest srishti-web --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
2. Copy this folder's app/, components/, lib/, public/logo.png and .env.local.example into the new project (overwrite).
3. cp .env.local.example .env.local and set `NEXT_PUBLIC_API_URL`
4. For mobile App Links / Universal Links, set `ANDROID_CERT_SHA256_FINGERPRINTS` and `APPLE_TEAM_ID` on the deployed site (see `app/.well-known/*` routes).
4. npm run dev, then open http://localhost:3000
5. In Spring Boot, allow CORS for http://localhost:3000.

## Doctor photos

The admin form saves the profile and posts a multipart `file` to
`/api/doctors/{id}/photo`. The hospital API stores the file, returns its public
URL, and handles replacements and removal. The frontend only processes new
portraits in memory. Keep `DOCTOR_PHOTO_DIR` or the old uploads directory
available for legacy images until those profiles have been migrated.

Install dependencies from the lockfile and deploy the frontend with `public/`,
`models/modnet.onnx`, and `models/MODNet-LICENSE.txt`. Background removal runs
on the server using ONNX Runtime WebAssembly and [MODNet](https://github.com/ZHKKKe/MODNet).
The model is the [Xenova ONNX export](https://huggingface.co/Xenova/modnet/blob/main/onnx/model.onnx)
under Apache 2.0 (SHA-256 `07c308cf0fc7e6e8b2065a12ed7fc07e1de8febb7dc7839d7b7f15dd66584df9`).
The form can also upload the original image when background removal is unchecked. Confirm that the reverse proxy accepts
5 MB uploads and that the frontend can reach the API for staff verification.
