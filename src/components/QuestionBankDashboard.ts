import { questionBank, modelDescriptions, type Question } from '../data/questionBank';

export interface DashboardStats {
  totalQuestions: number;
  difficultyDistribution: Record<number, number>;
  averageMaxSteps: number;
  questionsWithMountain: number;
  modelFrequency: Record<string, number>;
}

export class QuestionBankDashboard {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  private computeStats(): DashboardStats {
    const totalQuestions = questionBank.length;

    const difficultyDistribution: Record<number, number> = {};
    let totalMaxSteps = 0;
    let questionsWithMountain = 0;
    const modelFrequency: Record<string, number> = {};

    questionBank.forEach((q: Question) => {
      difficultyDistribution[q.difficulty] = (difficultyDistribution[q.difficulty] || 0) + 1;

      totalMaxSteps += q.maxSteps;

      const hasMountain = q.foldLines.some(line => line.type === 'mountain');
      if (hasMountain) {
        questionsWithMountain++;
      }

      modelFrequency[q.correctModelId] = (modelFrequency[q.correctModelId] || 0) + 1;
    });

    const averageMaxSteps = totalQuestions > 0 ? totalMaxSteps / totalQuestions : 0;

    return {
      totalQuestions,
      difficultyDistribution,
      averageMaxSteps,
      questionsWithMountain,
      modelFrequency
    };
  }

  private getDifficultyLabel(difficulty: number): string {
    const labels: Record<number, string> = {
      1: '简单',
      2: '中等',
      3: '困难'
    };
    return labels[difficulty] || `难度${difficulty}`;
  }

  private getDifficultyColor(difficulty: number): string {
    const colors: Record<number, string> = {
      1: '#4caf50',
      2: '#ff9800',
      3: '#f44336'
    };
    return colors[difficulty] || '#999';
  }

  private getDifficultyBg(difficulty: number): string {
    const colors: Record<number, string> = {
      1: '#e8f5e9',
      2: '#fff3e0',
      3: '#ffebee'
    };
    return colors[difficulty] || '#f5f5f5';
  }

  private render(): void {
    const stats = this.computeStats();

    const sortedDifficulties = Object.entries(stats.difficultyDistribution)
      .map(([k, v]) => ({ difficulty: Number(k), count: v }))
      .sort((a, b) => a.difficulty - b.difficulty);

    const sortedModels = Object.entries(stats.modelFrequency)
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count);

    const maxModelCount = sortedModels.length > 0 ? sortedModels[0].count : 1;

    this.container.innerHTML = `
      <div class="dashboard-container">
        <div class="dashboard-header">
          <h1>📊 题库分析看板</h1>
          <p class="dashboard-subtitle">折纸游戏题库数据统计概览</p>
        </div>

        <div class="dashboard-stats-grid">
          <div class="stat-card stat-card-primary">
            <div class="stat-card-icon">📚</div>
            <div class="stat-card-content">
              <div class="stat-card-label">题库总数</div>
              <div class="stat-card-value">${stats.totalQuestions}</div>
            </div>
          </div>

          <div class="stat-card stat-card-info">
            <div class="stat-card-icon">📏</div>
            <div class="stat-card-content">
              <div class="stat-card-label">平均最大步数</div>
              <div class="stat-card-value">${stats.averageMaxSteps.toFixed(1)}</div>
            </div>
          </div>

          <div class="stat-card stat-card-warning">
            <div class="stat-card-icon">⛰️</div>
            <div class="stat-card-content">
              <div class="stat-card-label">包含山折的题目</div>
              <div class="stat-card-value">${stats.questionsWithMountain}</div>
              <div class="stat-card-sub">${stats.totalQuestions > 0 ? Math.round((stats.questionsWithMountain / stats.totalQuestions) * 100) : 0}%
              </div>
            </div>
          </div>

          <div class="stat-card stat-card-success">
            <div class="stat-card-icon">🎯</div>
            <div class="stat-card-content">
              <div class="stat-card-label">正确模型种类</div>
              <div class="stat-card-value">${sortedModels.length}</div>
            </div>
          </div>
        </div>

        <div class="dashboard-sections">
          <div class="dashboard-section">
            <h2 class="section-title">📈 难度分布</h2>
            <div class="difficulty-bars">
              ${sortedDifficulties.map(item => `
                <div class="difficulty-bar-item">
                  <div class="difficulty-bar-header">
                    <span class="difficulty-label" style="color: ${this.getDifficultyColor(item.difficulty)}">${this.getDifficultyLabel(item.difficulty)}</span>
                    <span class="difficulty-count">${item.count} 题 (${stats.totalQuestions > 0 ? Math.round((item.count / stats.totalQuestions) * 100) : 0}%)</span>
                  </div>
                  <div class="difficulty-bar-track">
                    <div class="difficulty-bar-fill" style="width: ${stats.totalQuestions > 0 ? (item.count / stats.totalQuestions) * 100 : 0}%; background: ${this.getDifficultyColor(item.difficulty)};"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="dashboard-section">
            <h2 class="section-title">🧩 正确模型出现次数</h2>
            <div class="model-frequency-list">
              ${sortedModels.map(item => {
                const desc = modelDescriptions[item.id];
                const percentage = stats.totalQuestions > 0 ? (item.count / stats.totalQuestions) * 100 : 0;
                const barWidth = (item.count / maxModelCount) * 100;
                return `
                  <div class="model-frequency-item">
                    <div class="model-frequency-header">
                      <span class="model-name">${desc ? desc.name : item.id}</span>
                      <span class="model-count">${item.count} 次</span>
                    </div>
                    <div class="model-frequency-bar-track">
                      <div class="model-frequency-bar-fill" style="width: ${barWidth}%;"></div>
                    </div>
                    <div class="model-percentage">${percentage.toFixed(0)}%</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="dashboard-section">
          <h2 class="section-title">📋 题目明细</h2>
          <div class="question-table-container">
            <table class="question-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>题目名称</th>
                  <th>难度</th>
                  <th>最大步数</th>
                  <th>折痕数</th>
                  <th>山折</th>
                  <th>正确模型</th>
                </tr>
              </thead>
              <tbody>
                ${questionBank.map(q => {
                  const hasMountain = q.foldLines.some(line => line.type === 'mountain');
                  const modelDesc = modelDescriptions[q.correctModelId];
                  return `
                    <tr>
                      <td class="td-center">${q.id}</td>
                      <td>${q.name}</td>
                      <td class="td-center">
                        <span class="difficulty-badge" style="background: ${this.getDifficultyBg(q.difficulty)}; color: ${this.getDifficultyColor(q.difficulty)};">
                          ${this.getDifficultyLabel(q.difficulty)}
                        </span>
                      </td>
                      <td class="td-center">${q.maxSteps}</td>
                      <td class="td-center">${q.foldLines.length}</td>
                      <td class="td-center">
                        ${hasMountain ? '<span class="mountain-badge">✓ 含山折</span>' : '<span class="no-mountain-badge">—</span>'}
                      </td>
                      <td>${modelDesc ? modelDesc.name : q.correctModelId}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  destroy(): void {
    this.container.innerHTML = '';
  }
}
