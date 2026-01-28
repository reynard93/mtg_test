export type RootStackParamList = {
  MainMenu: undefined;
  DeckSelect: { mode: 'single' | 'multi' };
  DeckBuilder: { deckId?: string };
  GameSetup: { mode: 'single' | 'multi'; deckId: string };
  Game: { gameId: string };
  Settings: undefined;
  Multiplayer: undefined;
  Lobby: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
