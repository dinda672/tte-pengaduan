import {
  Box,
  Heading,
  VStack,
  Input,
  Button,
  Text,
  HStack,
  Avatar,
} from "@chakra-ui/react";
import { useState } from "react";

export default function LiveChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages([...messages, { text: input, sender: "user" }]);
    setInput("");
  };

  return (
    <Box bg="gray.50" p={6} rounded="xl" shadow="md" maxW="lg">
      <Heading size="md" mb={6} color="blue.700">
        Live Chat Bantuan
      </Heading>
      <VStack
        align="stretch"
        spacing={3}
        bg="white"
        p={4}
        rounded="md"
        shadow="sm"
        h="400px"
        overflowY="auto"
      >
        {messages.length === 0 && (
          <Text color="gray.400" textAlign="center">
            Belum ada pesan. Mulai percakapan!
          </Text>
        )}
        {messages.map((msg, i) => (
          <HStack
            key={i}
            justify={msg.sender === "user" ? "flex-end" : "flex-start"}
          >
            {msg.sender !== "user" && <Avatar size="sm" name="Admin" />}
            <Box
              bg={msg.sender === "user" ? "blue.100" : "gray.100"}
              p={2}
              rounded="xl"
              maxW="70%"
            >
              <Text fontSize="sm">{msg.text}</Text>
            </Box>
            {msg.sender === "user" && <Avatar size="sm" name="Kamu" />}
          </HStack>
        ))}
      </VStack>

      <HStack mt={4}>
        <Input
          placeholder="Tulis pesan..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button colorScheme="blue" onClick={sendMessage}>
          Kirim
        </Button>
      </HStack>
    </Box>
  );
}
