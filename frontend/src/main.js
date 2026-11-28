
import "./styles/main.css";

const app = document.getElementById("app");

app.innerHTML = `
    <div class="layout">

        <aside class="sidebar">
            <div class="brand">
                <div class="brand-icon">P</div>
                <div>
                    <h2>PaintStock</h2>
                    <span>Gestión de pinturas</span>
                </div>
            </div>

            <div class="menu-label">MENÚ PRINCIPAL</div>

            <nav class="navigation">
                <a href="#" class="nav-item active">
                    <span>▦</span> Dashboard
                </a>

                <a href="#" class="nav-item">
                    <span>▤</span> Inventario
                </a>

                <a href="#" class="nav-item">
                    <span>▣</span> Pedidos
                </a>

                <a href="#" class="nav-item">
                    <span>♙</span> Clientes
                </a>

                <a href="#" class="nav-item">
                    <span>⇄</span> Movimientos
                </a>

                <a href="#" class="nav-item">
                    <span>▥</span> Reportes
                </a>
            </nav>

            <div class="sidebar-bottom">
                <div class="user-avatar">A</div>
                <div class="user-info">
                    <strong>Administrador</strong>
                    <span>Panel de gestión</span>
                </div>
            </div>
        </aside>

        <main class="main-content">

            <header class="topbar">
                <div>
                    <h1>Dashboard</h1>
                    <p>Resumen general de tu negocio</p>
                </div>

                <div class="topbar-right">
                    <span class="status-indicator"></span>
                    <span>Sistema operativo</span>
                </div>
            </header>

            <section class="welcome">
                <div>
                    <h2>¡Bienvenido a PaintStock!</h2>
                    <p>Administra tu inventario y controla tu negocio desde un solo lugar.</p>
                </div>
                <div class="welcome-icon">🎨</div>
            </section>

            <section class="stats-grid">

                <article class="stat-card">
                    <div class="stat-icon blue">▤</div>
                    <span>Total de productos</span>
                    <h2>0</h2>
                    <small>Productos registrados</small>
                </article>

                <article class="stat-card">
                    <div class="stat-icon orange">⚠</div>
                    <span>Stock bajo</span>
                    <h2>0</h2>
                    <small>Productos por reponer</small>
                </article>

                <article class="stat-card">
                    <div class="stat-icon green">▣</div>
                    <span>Pedidos pendientes</span>
                    <h2>0</h2>
                    <small>Pedidos por atender</small>
                </article>

                <article class="stat-card">
                    <div class="stat-icon purple">♙</div>
                    <span>Total de clientes</span>
                    <h2>0</h2>
                    <small>Clientes registrados</small>
                </article>

            </section>

            <section class="dashboard-bottom">

                <article class="panel">
                    <div class="panel-header">
                        <h3>Actividad reciente</h3>
                        <span>Últimos movimientos</span>
                    </div>

                    <div class="empty-state">
                        <div>📋</div>
                        <h4>Sin actividad todavía</h4>
                        <p>Los movimientos de tu inventario aparecerán aquí.</p>
                    </div>
                </article>

                <article class="panel">
                    <div class="panel-header">
                        <h3>Accesos rápidos</h3>
                        <span>Acciones frecuentes</span>
                    </div>

                    <div class="quick-actions">
                        <button type="button">＋ Registrar producto</button>
                        <button type="button">⇄ Registrar movimiento</button>
                        <button type="button">▣ Crear pedido</button>
                    </div>
                </article>

            </section>

        </main>
    </div>
`;
