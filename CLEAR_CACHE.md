# Como limpar o cache e ver as mudanças

## Passos para ver as atualizações:

1. **Pare o servidor** (Ctrl + C no terminal)

2. **Limpe o cache do Next.js:**
   ```powershell
   Remove-Item -Recurse -Force .next
   ```

3. **Limpe o cache do navegador:**
   - Pressione `Ctrl + Shift + Delete`
   - Selecione "Imagens e arquivos em cache"
   - Clique em "Limpar dados"
   
   OU
   
   - Pressione `Ctrl + Shift + R` para hard refresh
   - Ou abra DevTools (F12) → Network → marque "Disable cache"

4. **Reinicie o servidor:**
   ```powershell
   npm run dev
   ```

5. **Acesse:** http://localhost:3000

## Se ainda não aparecer:

- Feche TODAS as abas do localhost
- Feche o navegador completamente
- Abra novamente e acesse http://localhost:3000
- Verifique no DevTools (F12) → Console se há erros

