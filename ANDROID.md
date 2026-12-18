# LoanSystem no Android

O aplicativo pode ser instalado pela tela inicial como PWA. O mesmo endereço recebe as atualizações da interface.

## Uso diário

1. Abra no Chrome do Android o endereço HTTPS da interface com esta versão publicada.
2. Na página de entrada ou em **Perfil**, toque em **Instalar aplicativo**. Também é possível usar o menu **⋮ → Adicionar à tela inicial → Instalar**.
3. Abra **LoanSystem** pelo ícone e entre com a conta habitual.
4. Em **Notificações**, escolha o horário, toque em **Ativar alertas** e permita as notificações do Chrome. Para verificar a entrega com o app fechado, use uma conta de teste com uma parcela próxima do vencimento.

Saldo, histórico, cobranças e gravações exigem conexão com a API. Ao abrir sem internet, o aplicativo oferece uma tela para tentar novamente. A entrega de alertas depende do serviço da API em execução, das chaves VAPID configuradas e das permissões do Android.

## Teste local por USB

Com as ferramentas Android Platform Tools instaladas no computador:

1. Inicie a API local com `npx nodemon` e a interface com `npm run dev` nas respectivas pastas.
2. Ative a depuração USB no Android, conecte-o ao computador e autorize o aparelho. Confira a conexão com `adb devices`.
3. Execute `adb reverse tcp:5173 tcp:5173` e `adb reverse tcp:3333 tcp:3333`. Se o Vite indicar outra porta, ajuste o primeiro comando e o endereço abaixo.
4. Abra `http://localhost:5173` no Chrome do celular. O navegador trata localhost como contexto seguro. Para testar notificações, confirme também a configuração VAPID da API local.
5. O teste por USB depende do computador ligado e do cabo conectado. Para uso independente no dia a dia, instale pelo endereço de produção.

A conta e os dados pertencem ao ambiente da API usada pela interface. Para validar o build local com PostgreSQL local, configure `VITE_API_URL=http://localhost:3333` antes de gerar o build.
