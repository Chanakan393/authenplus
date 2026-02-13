// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  // 1. Global Ignores: ไม่ต้องตรวจไฟล์เหล่านี้
  {
    ignores: ['eslint.config.mjs', 'dist/**', 'node_modules/**'],
  },

  // 2. Base Config: กฎพื้นฐานสำหรับทุกไฟล์ (JS/TS)
  eslint.configs.recommended,

  // 3. TypeScript Specific Config: กฎเฉพาะไฟล์ .ts เท่านั้น
  {
    files: ['**/*.ts'], // สำคัญ! บังคับใช้เฉพาะไฟล์ TypeScript
    extends: [
      ...tseslint.configs.recommendedTypeChecked,
    ],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // --- กฎที่คุณขอมา ---
      '@typescript-eslint/no-explicit-any': 'off', // ยอมให้ใช้ any ได้
      '@typescript-eslint/no-floating-promises': 'warn', // เตือนถ้าลืม await
      '@typescript-eslint/no-unsafe-argument': 'warn', // เตือนถ้าส่ง type ไม่ชัวร์เข้าฟังก์ชัน

      // --- กฎแนะนำเพิ่มเติมสำหรับ NestJS ---
      '@typescript-eslint/interface-name-prefix': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }], // เตือนตัวแปรไม่ได้ใช้ (ยกเว้นขึ้นต้นด้วย _)
    },
  },

  // 4. Prettier Integration: ต้องอยู่ล่างสุดเพื่อ override กฎตีกัน
  eslintPluginPrettierRecommended,
  {
    rules: {
      "prettier/prettier": ["error", { endOfLine: "auto" }],
    },
  },
);