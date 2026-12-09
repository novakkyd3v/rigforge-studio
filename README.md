# 🖥️ RigForge Studio — Montagem & Engenharia de Hardware 3D

> **Aplicação web 3D para montagem de PC, simulação de airflow, teste de POST e diagnóstico de hardware.**

O **RigForge Studio** permite simular a montagem completa de um computador em três etapas, da bancada antiestática até a instalação no gabinete panorâmico 3D de 10 ventoinhas e o teste de sinal de vídeo, aliando visualização 3D interativa com uma arquitetura orientada a objetos baseada em padrões de projeto clássicos.

---

## ✨ Destaques & Funcionalidades

- 🧩 **Bancada de Montagem 3D com Validação de Compatibilidade:** Selecione placa-mãe, CPU, cooler, memória RAM, SSD NVMe M.2, GPU, fonte e kit de ventoinhas com verificação automática de soquete (AM4, AM5, LGA1700) e memória (DDR4 / DDR5).
- 🌀 **Gabinete Panorâmico 3D & Simulação de Airflow:** Rotação em 360° com câmera livre e atalhos de ângulo, 10 ventoinhas RGB animadas e teste visual de fluxo de ar (admissão fria, dissipação central e exaustão).
- 🖥️ **Setup de Teste, POST & Sinal de Vídeo:** Acione o botão POWER para validar consumo energético, limite da fonte, componentes essenciais e temperatura crítica com retorno visual no monitor e efeitos sonoros via Tone.js.
- 📊 **Telemetria em Tempo Real:** Acompanhe consumo estimado (W), temperatura sob carga (°C), equilíbrio/gargalo de acordo com a estratégia de uso e investimento total (R$).
- 🎛️ **Modificadores Acumuláveis & Estratégias de Uso:** Combine modificadores como Perfil XMP / EXPO, Curva de Fans ARGB, Modo Silencioso / Eco e Overclock CPU / GPU, e alterne estratégias (Equilibrado, Jogos Competitivos e Render & Criação).
- 🔎 **Inspetor de Arquitetura Integrado:** Acompanhe em tempo real os eventos disparados pelos padrões de projeto implementados na aplicação e consulte o resumo de cada um.

---

## 🏗️ Padrões de Projeto Implementados

- **Singleton:** WorkbenchStore centraliza o estado único da bancada, gabinete, energia e ciclo de vida.
- **Facade:** SystemBootFacade coordena as validações de energia, POST, temperatura e saída de vídeo ao acionar o POWER.
- **Observer:** RigEventBus propaga mudanças de estado, histórico e traces arquiteturais para a interface e cenas 3D.
- **Command:** EquipPartCommand, UnequipPartCommand, ToggleModifierCommand e CommandHistory permitem Desfazer (Undo) e Refazer (Redo).
- **Factory:** HardwareFactory instancia os componentes do catálogo com suas especificações técnicas.
- **Strategy:** UsageStrategy (BalancedStrategy, CompetitiveGamingStrategy, RenderCreationStrategy) avalia gargalo, estabilidade e estimativa de FPS conforme o perfil de uso.
- **Decorator:** BuildCalculator e BuildModifierDecorator aplicam modificadores acumuláveis sobre consumo, temperatura e desempenho.
- **State:** RigLifecycleState modela os estados do ciclo de vida do sistema (Bancada Limpa, Montagem na Bancada, No Gabinete Desligado, Vídeo Ativo e Falha de Boot).
- **Dependency Injection:** RigForgeApp recebe suas dependências (store, factory, eventBus, commandHistory, bootFacade e audioEngine) na inicialização.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estruturação das visões de Bancada, Gabinete 3D, Setup de Vídeo e Inspetor de Arquitetura.
- **CSS3 & Tailwind CSS**: Estilização responsiva em Dark Mode, grade antiestática e animações de encaixe/remoção.
- **JavaScript (ES6+)**: Arquitetura orientada a objetos com os 9 padrões de projeto, gerenciamento de estado e histórico de comandos.
- **Three.js**: Renderização 3D da placa-mãe com componentes na bancada, gabinete panorâmico com 10 ventoinhas e partículas de airflow.
- **Tone.js**: Síntese de efeitos sonoros para encaixe, remoção, instalação no gabinete e bipes de POST.

---

## 🚀 Como Executar o Projeto

Como o projeto utiliza tecnologias front-end carregadas via CDN, não é necessário instalar dependências locais ou configurar servidor de build.

1. **Clone este repositório:**
   ```bash
   git clone https://github.com/novakkyd3v/rigforge-studio.git
   ```

2. **Acesse a pasta do projeto:**
   ```bash
   cd rigforge-studio
   ```

3. **Abra o arquivo `index.html` no seu navegador:**
   - Dica: Utilize a extensão **Live Server** do VS Code para uma melhor experiência de desenvolvimento.

---

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE) — sinta-se à vontade para usar, estudar e aprimorar o código!
