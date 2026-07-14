<p align="center">
  <img src="./.github/assets/logo.png" alt="PARSPACE logo" width="250" />
</p>

<p align="center">
  A real-time, feature-rich chat application built with a scalable, feature-based frontend architecture.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Socket.IO-black?style=flat&logo=socket.io&logoColor=white" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/TanStack%20Query-FF4154?style=flat&logo=reactquery&logoColor=white" alt="React Query" />
  <img src="https://img.shields.io/badge/Zustand-6F4E37?style=flat" alt="Zustand" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/shadcn%2Fui-000000?style=flat" alt="shadcn/ui" />
</p>

**🔗 Live Demo:** [parspace.ir](https://parspace.ir)

---

## 📸 Screenshots

<p align="center">
  <img src="./.github/assets/screenshot-1.png" alt="PARSPACE chat view" width="800" />
</p>
<p align="center">
  <img src="./.github/assets/screenshot-2.png" alt="PARSPACE mobile view" width="800" />
</p>


---

## 📑 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Engineering Highlights](#-engineering-highlights)
- [Project Structure](#-project-structure)

---

## 📖 About

PARSPACE is a real-time messaging application, developed as the **frontend** of a full chat platform. It focuses on delivering an instant, native-app-like messaging experience through optimistic UI updates, real-time synchronization via Socket.IO, and careful performance engineering around large, dynamic message lists.

The project follows a **feature-based architecture** (inspired by bulletproof-react), keeping domains such as `chat`, `message`, `auth`, and `contact` fully isolated and independently maintainable.

---

## ✨ Features

### 💬 Real-time Messaging

- **Optimistic UI updates** — sending, editing, and deleting a message updates the UI instantly for the sender, and is synchronized to the recipient in real time over Socket.IO with the same optimistic behavior
- Message actions: **edit · delete · copy · forward · reply**
- Bulk actions: **multi-select delete · multi-select forward · multi-select copy**
- Message **seen/read status**
- **Online presence** and **last-seen** status
- Swipe-to-reply gesture support on mobile

### 🎙️ Rich Media

- Image sending
- Voice messages with waveform visualization
- Custom-built emoji system and emoji picker (built in-house, no third-party emoji library)

### 🔍 Search

- Message search
- User search
- Contact search

### 👥 Contacts & Groups

- Add users to contacts
- Create group chats

### ⚡ Performance & UX

- **Bidirectional infinite scroll** — loads older and newer messages seamlessly, including smooth "jump to reply" navigation within the timeline
- **Fully responsive UI** — optimized layouts for both desktop and mobile

---

## 🛠️ Tech Stack

| Category      | Technology                       | Purpose                                       |
| ------------- | -------------------------------- | --------------------------------------------- |
| UI Library    | **React**                        | Component-driven UI                           |
| Real-time     | **Socket.IO**                    | Bi-directional real-time messaging & presence |
| Server State  | **TanStack Query (react-query)** | Data fetching, caching, infinite queries      |
| Client State  | **Zustand**                      | Lightweight global & local state management   |
| Validation    | **Zod**                          | Schema validation                             |
| Forms         | **React Hook Form**              | Form state management & validation            |
| UI Components | **shadcn/ui**                    | Accessible, composable UI primitives          |
| Styling       | **Tailwind CSS**                 | Utility-first styling                         |
| HTTP Client   | **Axios**                        | REST API communication                        |
| Routing       | **React Router**                 | Client-side routing                           |

---

## 🚀 Engineering Highlights

A few notable problems solved during development:

- **Scroll/reply race condition** — resolved a race condition between auto-scroll and "jump to reply" navigation using a dedicated Zustand-based scroll lock (`isJumping` flag)
- **Bidirectional pagination** — implemented seamless two-directional infinite scroll using `useInfiniteQuery` combined with `IntersectionObserver`
- **Socket-driven state consistency** — orchestrated Socket.IO events with React Query's Optimistic Updates to prevent state desynchronization under high-frequency socket traffic, delivering a zero-latency UX without extra network fetches
- **Live audio processing** — leveraged the Web Audio API and WaveSurfer.js for real-time audio stream processing and waveform rendering during voice message recording
- **Decoupled global UI state** — used Zustand to cleanly manage cross-cutting UI state (e.g. cross-page search, multi-select actions) without prop drilling
- **Custom rich-text input** — built a `contenteditable`-based rich text editor with careful handling of HTML entity encoding
- **Architecture refactor** — split an oversized single `chat` module into independent `chat` and `message` domains, following feature-based architecture principles

---

## 🏗️ Project Structure

```
src/
├── assets/
├── features/
│   ├── auth/
│   │   ├── api/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── hooks/
│   │   ├── schemas/
│   │   ├── store/
│   │   └── index.ts
│   ├── chat/
│   │   ├── api/
│   │   ├── components/
│   │   │   ├── header/
│   │   │   ├── modals/
│   │   │   ├── parts/
│   │   │   └── sidebar/
│   │   ├── hooks/
│   │   ├── store/
│   │   ├── types/
│   │   ├── utils/
│   │   └── index.ts
│   ├── contact/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── index.ts
│   └── message/
│       ├── api/
│       ├── components/
│       │   ├── input-panel/
│       │   ├── message-list/
│       │   ├── modals/
│       │   └── search/
│       ├── hooks/
│       ├── store/
│       ├── types/
│       ├── utils/
│       └── index.ts
├── pages/
├── shared/
│   ├── api/
│   ├── components/
│   │   ├── common/
│   │   ├── graphics/
│   │   ├── guards/
│   │   └── ui/
│   ├── constants/
│   ├── hooks/
│   ├── libs/
│   ├── store/
│   └── types/
├── App.tsx
├── index.css
├── main.tsx
└── router.tsx
```

Each feature (`auth`, `chat`, `contact`, `message`) is self-contained with its own `api`, `components`, `hooks`, `store`, and `types`, and exposes a single public surface through `index.ts`. Cross-feature, reusable logic lives in `shared/`.


