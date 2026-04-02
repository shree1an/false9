import { View, Text, Image, StyleSheet } from "react-native";

interface AuthHeaderProps {
  title: string;
}

export default function AuthHeader({ title }: AuthHeaderProps) {
  return (
    <View style={styles.container}>
      <Image source={require("../../assets/images/logo.png")} style={styles.logo} />
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    marginBottom: 10 
  },
  logo: {
    width: 180,
    height: 120,
    alignSelf: "center",
    marginTop: 20,
    marginBottom: 10,
    resizeMode: "contain",
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
    padding: 16,
    textAlign: "left",
  },
});