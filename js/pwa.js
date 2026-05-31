const installBanner = document.getElementById('install-banner');
let deferredPrompt = null;

const showToast = (message) => {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
    position: fixed;
    bottom: 80px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0,0,0,0.8);
    color: #fff;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 14px;
    z-index: 1000;
    animation: fadeOut 2s forwards;
    white-space: nowrap;
  `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2000);
}

const showUpdateNotification = () => {
    const notification = document.createElement('div');
    notification.innerHTML = `
    <div style="
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #F29C11;
      color: #fff;
      padding: 12px 24px;
      border-radius: 8px;
      font-family: 'Cinzel', cursive;
      z-index: 1001;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0,0,0,0.3);
      animation: slideUp 0.5s ease;
    ">
      🔄 Nova versão disponível! Clique para atualizar
    </div>
  `;
    document.body.appendChild(notification);

    notification.addEventListener('click', () => {
        window.location.reload();
    });

    setTimeout(() => {
        notification.remove();
    }, 5000);
}

const registerServiceWorker = () => {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then((registration) => {
                    console.log('✅ Service Worker registrado com sucesso!', registration.scope);

                    registration.addEventListener('updatefound', () => {
                        const newWorker = registration.installing;
                        console.log('🔄 Novo Service Worker encontrado!');

                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                console.log('📢 Nova versão disponível! Recarregue para atualizar.');
                                showUpdateNotification();
                            }
                        });
                    });
                })
                .catch((error) => {
                    console.error('❌ Erro no registro do Service Worker:', error);
                });
        });
    }
}

const handleOnlineStatus = () => {
    window.addEventListener('online', () => {
        console.log('📡 Conexão恢复!');
        showToast('Conexão恢复! 🎉');
    });

    window.addEventListener('offline', () => {
        console.log('📡 Sem conexão!');
        showToast('Sem conexão! Jogando offline... 🎮');
    });
}

const handleInstallPrompt = () => {
    window.addEventListener('beforeinstallprompt', (e) => {
        console.log('📱 PWA pode ser instalado!');
        e.preventDefault();
        deferredPrompt = e;

        if (installBanner) {
            installBanner.style.display = 'block';
        }
    });

    if (installBanner) {
        installBanner.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                console.log(`Usuário ${outcome} a instalação`);
                deferredPrompt = null;
                installBanner.style.display = 'none';
            }
        });
    }
}

const handleAppInstalled = () => {
    window.addEventListener('appinstalled', () => {
        console.log('✅ App instalado com sucesso!');
        showToast('App instalado! 🎉');

        if (installBanner) {
            installBanner.style.display = 'none';
        }
    });
}

const addAnimationsCSS = () => {
    const style = document.createElement('style');
    style.textContent = `
    @keyframes slideUp {
      from {
        transform: translateY(100px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    
    @keyframes fadeOut {
      0% { opacity: 1; }
      70% { opacity: 1; }
      100% { opacity: 0; visibility: hidden; }
    }
  `;
    document.head.appendChild(style);
}

const checkAppVersion = async () => {
    try {
        const response = await fetch('/manifest.json');
        const manifest = await response.json();
        console.log('📱 App:', manifest.name, '| Versão:', manifest.version || '1.0.0');
    } catch (error) {
        console.log('Erro ao verificar versão:', error);
    }
}

const initPWA = () => {
    registerServiceWorker();
    handleOnlineStatus();
    handleInstallPrompt();
    handleAppInstalled();
    addAnimationsCSS();
    checkAppVersion();
}

// Inicializar tudo quando a página carregar
window.onload = () => {
    initPWA();
}