import { execSync } from 'child_process';
import { copyFileSync, mkdirSync, readdirSync, statSync, rmSync } from 'fs';
import { join } from 'path';

const distPath = 'dist';
const currentBranch = execSync('git branch --show-current', { encoding: 'utf-8' }).trim();

if (currentBranch !== 'master' && currentBranch !== 'main') {
  console.error('Ошибка: деплой должен выполняться из ветки master или main');
  process.exit(1);
}

console.log('Сборка проекта...');
execSync('npm run build', { stdio: 'inherit' });

console.log('Переключение на ветку gh-pages...');
try {
  execSync('git checkout gh-pages', { stdio: 'inherit' });
} catch (error) {
  console.log('Создание ветки gh-pages...');
  execSync('git checkout --orphan gh-pages', { stdio: 'inherit' });
}

console.log('Очистка ветки gh-pages...');
execSync('git rm -rf .', { stdio: 'inherit' });

console.log('Копирование файлов из dist...');
function copyRecursive(src, dest) {
  const entries = readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    
    if (entry.isDirectory()) {
      mkdirSync(destPath, { recursive: true });
      copyRecursive(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

copyRecursive(distPath, '.');

console.log('Добавление файлов в git...');
execSync('git add .', { stdio: 'inherit' });

console.log('Создание коммита...');
try {
  execSync('git commit -m "Deploy to GitHub Pages"', { stdio: 'inherit' });
} catch (error) {
  console.log('Нет изменений для коммита');
}

console.log('Возврат на ветку master...');
execSync('git checkout master', { stdio: 'inherit' });

console.log('✅ Деплой завершен! Теперь выполните: git push origin gh-pages');
