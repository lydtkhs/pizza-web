export interface OrderEvent {
  day: number;
  pizzaName: string;
  correct: boolean;
  remainingPatience: number;
  isVip: boolean;
}

export class ScoreManager {
  private static readonly BASE_CORRECT_SCORE = 100;
  private static readonly WRONG_ORDER_PENALTY = 20;
  private static readonly STREAK_BONUS_PER_STEP = 15;
  private static readonly PATIENCE_BONUS_DIVISOR = 4;
  private static readonly PEEK_HINT_PENALTY = 5;
  public static readonly MAX_DAYS = 5;

  private score: number = 0;
  private correctCount: number = 0;
  private wrongCount: number = 0;
  private currentStreak: number = 0;
  private lastPointsDelta: number = 0;
  private currentDay: number = 1;
  private fedToCatCount: number = 0;
  private orderHistory: string[] = [];
  private pizzaTypeCounts: Map<string, number> = new Map();
  private orderEvents: OrderEvent[] = [];

  constructor() {
    this.reset();
  }

  public addCorrectOrder(remainingPatience: number, isVip: boolean = false): void {
    this.currentStreak++;
    const patienceBonus = Math.floor(Math.max(0, remainingPatience) / ScoreManager.PATIENCE_BONUS_DIVISOR);
    const streakBonus =
      this.currentStreak >= 2 ? (this.currentStreak - 1) * ScoreManager.STREAK_BONUS_PER_STEP : 0;
    let gained = ScoreManager.BASE_CORRECT_SCORE + patienceBonus + streakBonus;

    if (isVip) {
      gained *= 2;
    }

    this.score += gained;
    this.correctCount++;
    this.lastPointsDelta = gained;
  }

  public addWrongOrder(): void {
    this.currentStreak = 0;
    const previousScore = this.score;
    this.score = Math.max(0, this.score - ScoreManager.WRONG_ORDER_PENALTY);
    this.wrongCount++;
    this.lastPointsDelta = this.score - previousScore;
  }

  public addMissedOrder(): void {
    this.addWrongOrder();
  }

  public recordOrder(
    pizzaName: string,
    correct: boolean,
    remainingPatience: number = 0,
    isVip: boolean = false
  ): void {
    const safeName = !pizzaName || pizzaName.trim().length === 0 ? "Custom Pizza" : pizzaName;
    const status = correct ? "CORRECT" : "WRONG";
    this.orderHistory.push(`Day ${this.currentDay} | ${safeName} -> ${status}`);
    this.pizzaTypeCounts.set(safeName, (this.pizzaTypeCounts.get(safeName) ?? 0) + 1);
    this.orderEvents.push({
      day: this.currentDay,
      pizzaName: safeName,
      correct,
      remainingPatience,
      isVip,
    });
  }

  public addFedToCat(): void {
    this.fedToCatCount++;
  }

  public advanceDay(): boolean {
    if (this.currentDay < ScoreManager.MAX_DAYS) {
      this.currentDay++;
      return true;
    }
    return false;
  }

  public isAllDaysCompleted(): boolean {
    return this.currentDay >= ScoreManager.MAX_DAYS;
  }

  public reset(): void {
    this.score = 0;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.currentStreak = 0;
    this.lastPointsDelta = 0;
    this.currentDay = 1;
    this.fedToCatCount = 0;
    this.orderHistory = [];
    this.pizzaTypeCounts = new Map();
    this.orderEvents = [];
  }

  public applyPeekPenalty(): void {
    const previousScore = this.score;
    this.score = Math.max(0, this.score - ScoreManager.PEEK_HINT_PENALTY);
    this.lastPointsDelta = this.score - previousScore;
  }

  public getFiveDayReportText(): string {
    const lines: string[] = [
      "=== 5-DAY SHIFT SUMMARY ===",
      `Total Score: ${this.score} pts`,
      `Correct Orders: ${this.correctCount}`,
      `Wrong / Missed Orders: ${this.wrongCount}`,
      `Pizzas Fed to Cat: ${this.fedToCatCount}`,
      "",
      "--- Pizza Types Made ---",
    ];

    if (this.pizzaTypeCounts.size === 0) {
      lines.push("None");
    } else {
      for (const [name, count] of this.pizzaTypeCounts.entries()) {
        lines.push(`- ${name}: ${count}`);
      }
    }

    lines.push("", "--- Order History ---");
    if (this.orderHistory.length === 0) {
      lines.push("No orders recorded.");
    } else {
      lines.push(...this.orderHistory);
    }

    return lines.join("\n");
  }

  public getScore(): number {
    return this.score;
  }

  public getCorrectCount(): number {
    return this.correctCount;
  }

  public getWrongCount(): number {
    return this.wrongCount;
  }

  public getCurrentStreak(): number {
    return this.currentStreak;
  }

  public getLastPointsDelta(): number {
    return this.lastPointsDelta;
  }

  public getCurrentDay(): number {
    return this.currentDay;
  }

  public getFedToCatCount(): number {
    return this.fedToCatCount;
  }

  public getOrderHistory(): readonly string[] {
    return this.orderHistory;
  }

  public getPizzaTypeCounts(): ReadonlyMap<string, number> {
    return this.pizzaTypeCounts;
  }

  public getOrderEvents(): readonly OrderEvent[] {
    return this.orderEvents;
  }
}