const PREFIX = 'cg2_';

export const storage = {
  save<T>(key: string, value: T): void {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch {}
  },
  load<T>(key: string, def: T): T {
    try {
      const v = localStorage.getItem(PREFIX + key);
      return v !== null ? JSON.parse(v) as T : def;
    } catch { return def; }
  },
  remove(key: string): void {
    try { localStorage.removeItem(PREFIX + key); } catch {}
  },
  getSolvedPhrases(): string[] {
    return this.load<string[]>('solved_phrases', []);
  },
  addSolvedPhrase(text: string): void {
    const solved = this.getSolvedPhrases();
    if (!solved.includes(text)) {
      solved.push(text);
      this.save('solved_phrases', solved);
    }
  },
  clearSolvedPhrases(): void {
    this.save('solved_phrases', []);
  },
};
