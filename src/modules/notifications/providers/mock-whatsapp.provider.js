export const sendWhatsAppMessage = async ({ to, message }) => {
  if (!to || !message) {
    throw new Error("Recipient phone number and message are required");
  }

  const maskedNumber = `****${to.slice(-4)}`;

  console.log("--------------------------------");
  console.log("MOCK WHATSAPP NOTIFICATION");
  console.log("Recipient:", maskedNumber);
  console.log("Message simulation: Successful");
  console.log("--------------------------------");

  return {
    success: true,
    provider: "MOCK_WHATSAPP"
  };
};
