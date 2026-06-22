import './style.css'
import { OrigamiGame } from './game/OrigamiGame'
import { QuestionBankDashboard } from './components/QuestionBankDashboard'

const app = document.querySelector<HTMLDivElement>('#app')!

let currentView: 'game' | 'dashboard' = 'dashboard'
let gameInstance: OrigamiGame | null = null
let dashboardInstance: QuestionBankDashboard | null = null

function renderTabs(): void {
  const tabsContainer = document.createElement('div')
  tabsContainer.className = 'view-tabs'
  tabsContainer.innerHTML = `
    <button class="view-tab ${currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
      📊 题库分析看板
    </button>
    <button class="view-tab ${currentView === 'game' ? 'active' : ''}" data-view="game">
      🎮 折纸游戏
    </button>
  `
  app.appendChild(tabsContainer)

  const contentContainer = document.createElement('div')
  contentContainer.id = 'content-container'
  app.appendChild(contentContainer)

  tabsContainer.querySelectorAll('.view-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const view = (tab as HTMLElement).dataset.view as 'game' | 'dashboard'
      if (view !== currentView) {
        currentView = view
        updateTabs()
        renderContent()
      }
    })
  })
}

function updateTabs(): void {
  document.querySelectorAll('.view-tab').forEach(tab => {
    const view = (tab as HTMLElement).dataset.view
    if (view === currentView) {
      tab.classList.add('active')
    } else {
      tab.classList.remove('active')
    }
  })
}

function renderContent(): void {
  const contentContainer = document.querySelector<HTMLDivElement>('#content-container')!
  contentContainer.innerHTML = ''

  if (gameInstance) {
    gameInstance.destroy()
    gameInstance = null
  }
  if (dashboardInstance) {
    dashboardInstance.destroy()
    dashboardInstance = null
  }

  if (currentView === 'game') {
    gameInstance = new OrigamiGame(contentContainer)
  } else {
    dashboardInstance = new QuestionBankDashboard(contentContainer)
  }
}

renderTabs()
renderContent()
