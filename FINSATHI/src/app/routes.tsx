import { createBrowserRouter } from "react-router";
import { Root } from "./Root";
import { HomeScreen } from "./components/screens/HomeScreen";
import { InsightsScreen } from "./components/screens/InsightsScreen";
import { GoalsScreen } from "./components/screens/GoalsScreen";
import { AIChatScreen } from "./components/screens/AIChatScreen";
import { AffordabilityScreen } from "./components/screens/AffordabilityScreen";
import { FutureSimulationScreen } from "./components/screens/FutureSimulationScreen";
import { AutoFlowScreen } from "./components/screens/AutoFlowScreen";
import { PersonalityScreen } from "./components/screens/PersonalityScreen";
import { SMSSimulatorScreen } from "./components/screens/SMSSimulatorScreen";
import { SMSTransactionsScreen } from "./components/screens/SMSTransactionsScreen";
import { ProfileScreen } from "./components/screens/ProfileScreen";
import WalletScreen from "./components/screens/WalletScreen";
import LootModeScreen from "./components/screens/LootModeScreen";
import SquadGoalsScreen from "./components/screens/SquadGoalsScreen";
import FINSathiScoreScreen from "./components/screens/FINSathiScoreScreen";
import AchievementsScreen from "./components/screens/AchievementsScreen";
import BankLinkScreen from "./components/screens/BankLinkScreen";
import ManualBalanceScreen from "./components/screens/ManualBalanceScreen";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: HomeScreen },
      { path: "insights", Component: InsightsScreen },
      { path: "goals", Component: GoalsScreen },
      { path: "ai", Component: AIChatScreen },
      { path: "affordability", Component: AffordabilityScreen },
      { path: "future-simulation", Component: FutureSimulationScreen },
      { path: "auto-flow", Component: AutoFlowScreen },
      { path: "personality", Component: PersonalityScreen },
      { path: "sms-simulator", Component: SMSSimulatorScreen },
      { path: "sms-transactions", Component: SMSTransactionsScreen },
      { path: "profile", Component: ProfileScreen },
      { path: "bank-link", Component: BankLinkScreen },
      { path: "add-balance", Component: ManualBalanceScreen },
      { path: "wallet", Component: WalletScreen },
      { path: "loot-mode", Component: LootModeScreen },
      { path: "squad-goals", Component: SquadGoalsScreen },
      { path: "finsathi-score", Component: FINSathiScoreScreen },
      { path: "achievements", Component: AchievementsScreen },
    ],
  },
]);
