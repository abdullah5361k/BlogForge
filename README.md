# BlogForge

An AI blog-writing agent built with LangGraph. It can research current topics, write sections in parallel, and optionally generate images stored on Cloudinary.

## Setup

```bash
npm install
npm --prefix web install
cp .env.example .env
```

Add your Anthropic key to `.env`. OpenAI and Cloudinary credentials are also required when image generation is enabled.

## Run

```bash
npm run dev:gui
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build:all
```
