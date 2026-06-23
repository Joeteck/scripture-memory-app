import { useColorScheme } from "react-native";
import { lightTheme, darkTheme, Theme } from "./colors";
export { type } from "./typography";
export { fonts } from "./typography";

export function useTheme(): Theme {
  const scheme = useColorScheme();
  return scheme === "dark" ? darkTheme : lightTheme;
}
