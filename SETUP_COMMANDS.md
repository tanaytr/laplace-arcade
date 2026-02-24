# LAPLACE ARCADE — SETUP COMMANDS

## 1. CREATE PROJECT (from scratch via Vite)

```bash
npm create vite@latest laplace-arcade -- --template react-ts
cd laplace-arcade
```

## 2. INSTALL DEPENDENCIES

```bash
npm install recharts lucide-react mathjs
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

## 3. FOLDER STRUCTURE

After setup, your `src/` folder should look like this:

```
laplace-arcade/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── .eslintrc.cjs
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── engine/
    │   └── LaplaceEngine.ts
    └── components/
        ├── TetrisBlock.tsx
        ├── AnimatedTitle.tsx
        ├── PoleZeroPlot.tsx
        └── SlideView.tsx
```

## 4. CREATE FOLDER STRUCTURE (Windows CMD)

```cmd
cd laplace-arcade
mkdir src\engine
mkdir src\components
```

## 4b. CREATE FOLDER STRUCTURE (Mac/Linux)

```bash
cd laplace-arcade
mkdir -p src/engine src/components
```

## 5. COPY ALL FILES

Replace the contents of each file with the provided source files:
- `index.html`
- `package.json`
- `tsconfig.json`
- `tsconfig.node.json`
- `vite.config.ts`
- `tailwind.config.js`
- `postcss.config.js`
- `.eslintrc.cjs`
- `src/main.tsx`
- `src/App.tsx`
- `src/index.css`
- `src/engine/LaplaceEngine.ts`
- `src/components/TetrisBlock.tsx`
- `src/components/AnimatedTitle.tsx`
- `src/components/PoleZeroPlot.tsx`
- `src/components/SlideView.tsx`

## 6. RUN

```bash
npm run dev
```

Open http://localhost:5173

## 7. BUILD FOR PRODUCTION

```bash
npm run build
npm run preview
```
