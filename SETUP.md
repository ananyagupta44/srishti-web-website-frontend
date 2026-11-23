# Srishti Hospital web: setup

1. npx create-next-app@latest srishti-web --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
2. Copy this folder's app/, components/, lib/, public/logo.png and .env.local.example into the new project (overwrite).
3. cp .env.local.example .env.local and set NEXT_PUBLIC_API_URL
4. npm run dev, then open http://localhost:3000
5. In Spring Boot, allow CORS for http://localhost:3000.
