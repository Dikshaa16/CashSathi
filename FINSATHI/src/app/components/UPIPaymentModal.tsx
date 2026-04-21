import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Copy, Share2, CheckCircle2, QrCode as QrCodeIcon } from "lucide-react";
import QRCode from "qrcode";
import { api } from "../../services/api";

interface Props {
  onClose: () => void;
  mode: "send" | "receive" | "add";
  user: any;
}

export function UPIPaymentModal({ onClose, mode, user }: Props) {
  const [amount, setAmount] = useState("");
  const [upiId, setUpiId] = useState("");
  const [note, setNote] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  // Generate QR code for receive mode
  useEffect(() => {
    if (mode === "receive" && user?.upiId) {
      generateQRCode();
    }
  }, [mode, user, amount, note]);

  const generateQRCode = async () => {
    try {
      const userUpiId = user?.linkedUpiId || user?.upiId || `${user?.phone}@finsathi`;
      
      // UPI payment link format: upi://pay?pa=UPI_ID&pn=NAME&am=AMOUNT&tn=NOTE&cu=INR
      let upiLink = `upi://pay?pa=${userUpiId}&pn=${encodeURIComponent(user?.firstName + ' ' + user?.lastName)}&cu=INR`;
      
      if (amount && parseFloat(amount) > 0) {
        upiLink += `&am=${parseFloat(amount)}`;
      }
      
      if (note) {
        upiLink += `&tn=${encodeURIComponent(note)}`;
      }
      
      const qrDataUrl = await QRCode.toDataURL(upiLink, {
        width: 300,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
        errorCorrectionLevel: "M",
      });
      
      setQrCode(qrDataUrl);
    } catch (error) {
      console.error("QR generation error:", error);
    }
  };

  const handleCopyUPI = () => {
    const userUpiId = user?.linkedUpiId || user?.upiId || `${user?.phone}@finsathi`;
    navigator.clipboard.writeText(userUpiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const userUpiId = user?.linkedUpiId || user?.upiId || `${user?.phone}@finsathi`;
    let upiLink = `upi://pay?pa=${userUpiId}&pn=${encodeURIComponent(user?.firstName + ' ' + user?.lastName)}&cu=INR`;
    
    if (amount && parseFloat(amount) > 0) {
      upiLink += `&am=${parseFloat(amount)}`;
    }
    
    if (note) {
      upiLink += `&tn=${encodeURIComponent(note)}`;
    }

    const shareText = `Pay ${user?.firstName} ${user?.lastName} via UPI\n${amount ? `Amount: ₹${amount}\n` : ''}${note ? `Note: ${note}\n` : ''}UPI ID: ${userUpiId}\n\n${upiLink}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Pay via UPI",
          text: shareText,
        });
      } catch (err) {
        navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } else {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendMoney = async () => {
    if (!upiId || !amount) return;
    
    setLoading(true);
    try {
      const response = await api.request("/upi/send", {
        method: "POST",
        body: JSON.stringify({
          upiId,
          amount: parseFloat(amount),
          note,
        }),
      });

      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (error) {
      console.error("Send money error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMoney = async () => {
    if (!amount) return;
    
    setLoading(true);
    try {
      // Create UPI order
      const response = await api.request("/upi/create-order", {
        method: "POST",
        body: JSON.stringify({
          amount: parseFloat(amount),
        }),
      });

      if (response.success && response.order) {
        // In production, integrate with Razorpay or other payment gateway
        // For now, simulate success
        setSuccess(true);
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (error) {
      console.error("Add money error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "send") {
      handleSendMoney();
    } else if (mode === "add") {
      handleAddMoney();
    }
  };

  const getTitle = () => {
    switch (mode) {
      case "send":
        return "Send Money";
      case "receive":
        return "Receive Money";
      case "add":
        return "Add Money";
      default:
        return "Payment";
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
        style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
        onClick={onClose}
      >
        <motion.div
          key="modal"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          className="w-full md:max-w-md rounded-t-3xl md:rounded-3xl overflow-hidden"
          style={{ background: "#121219", border: "1px solid rgba(255,255,255,0.07)" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Handle (mobile) */}
          <div className="flex justify-center pt-3 pb-1 md:hidden">
            <div className="w-10 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.15)" }} />
          </div>

          <div className="px-6 pt-4 pb-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <p style={{ fontSize: "18px", color: "#fff" }}>{getTitle()}</p>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.06)" }}
              >
                <X size={16} color="rgba(255,255,255,0.5)" strokeWidth={2} />
              </motion.button>
            </div>

            {mode === "receive" ? (
              // Receive Money Mode - Show QR Code
              <div className="space-y-4">
                {/* Amount input (optional) */}
                <div>
                  <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "8px" }}>
                    AMOUNT (OPTIONAL)
                  </p>
                  <div
                    className="flex items-center gap-2 px-4 py-4 rounded-2xl"
                    style={{
                      background: "#181820",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <span style={{ fontSize: "22px", color: "rgba(255,255,255,0.4)" }}>₹</span>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="flex-1 bg-transparent outline-none"
                      style={{ fontSize: "28px", color: "#fff", letterSpacing: "-1px" }}
                    />
                  </div>
                </div>

                {/* Note input (optional) */}
                <div>
                  <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "8px" }}>
                    NOTE (OPTIONAL)
                  </p>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="What's this payment for?"
                    className="w-full px-4 py-3 rounded-2xl outline-none"
                    style={{
                      background: "#181820",
                      border: "1px solid rgba(255,255,255,0.07)",
                      fontSize: "13px",
                      color: "#fff",
                    }}
                  />
                </div>

                {/* QR Code Display */}
                <div className="text-center pt-4 border-t" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginBottom: "12px" }}>
                    Scan QR code with any UPI app
                  </p>
                  <div className="flex justify-center gap-2 mb-4" style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)" }}>
                    <span>📱 Google Pay</span>
                    <span>•</span>
                    <span>PhonePe</span>
                    <span>•</span>
                    <span>Paytm</span>
                  </div>
                  
                  {qrCode && (
                    <div className="inline-block p-4 bg-white rounded-2xl shadow-lg mb-4">
                      <img src={qrCode} alt="UPI QR Code" className="w-64 h-64" />
                    </div>
                  )}

                  {/* UPI ID Display */}
                  <div className="p-4 rounded-2xl mb-4" style={{ background: "#181820" }}>
                    <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "8px" }}>
                      YOUR UPI ID
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <p style={{ fontSize: "14px", color: "#00D68F", fontFamily: "monospace" }}>
                        {user?.linkedUpiId || user?.upiId || `${user?.phone}@finsathi`}
                      </p>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={handleCopyUPI}
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ background: "rgba(0,214,143,0.1)" }}
                      >
                        {copied ? (
                          <CheckCircle2 size={14} color="#00D68F" strokeWidth={2} />
                        ) : (
                          <Copy size={14} color="#00D68F" strokeWidth={2} />
                        )}
                      </motion.button>
                    </div>
                  </div>

                  {/* Amount Display (if set) */}
                  {amount && parseFloat(amount) > 0 && (
                    <div className="p-3 rounded-xl mb-4" style={{ background: "rgba(0,214,143,0.1)" }}>
                      <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>Requesting</p>
                      <p style={{ fontSize: "24px", color: "#00D68F", fontWeight: 600 }}>₹{amount}</p>
                    </div>
                  )}

                  {/* Share Button */}
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleShare}
                    className="w-full py-4 rounded-2xl flex items-center justify-center gap-2"
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <Share2 size={16} color="rgba(255,255,255,0.6)" strokeWidth={2} />
                    <span style={{ fontSize: "15px", color: "#fff", fontWeight: 500 }}>
                      Share Payment Link
                    </span>
                  </motion.button>
                </div>
              </div>
            ) : (
              // Send/Add Money Mode - Show Form
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "send" && (
                  <div>
                    <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "8px" }}>
                      UPI ID OR PHONE
                    </p>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="9876543210@finsathi"
                      className="w-full px-4 py-3 rounded-2xl outline-none"
                      style={{
                        background: "#181820",
                        border: "1px solid rgba(255,255,255,0.07)",
                        fontSize: "13px",
                        color: "#fff",
                      }}
                      required
                    />
                  </div>
                )}

                <div>
                  <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "8px" }}>
                    AMOUNT
                  </p>
                  <div
                    className="flex items-center gap-2 px-4 py-4 rounded-2xl"
                    style={{
                      background: "#181820",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <span style={{ fontSize: "22px", color: "rgba(255,255,255,0.4)" }}>₹</span>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="flex-1 bg-transparent outline-none"
                      style={{ fontSize: "28px", color: "#fff", letterSpacing: "-1px" }}
                      required
                      autoFocus
                    />
                  </div>
                </div>

                {mode === "add" && (
                  <div className="grid grid-cols-3 gap-2">
                    {[500, 1000, 2000, 5000, 10000, 20000].map((amt) => (
                      <motion.button
                        key={amt}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setAmount(amt.toString())}
                        className="px-4 py-2 rounded-xl"
                        style={{
                          background: "#181820",
                          border: "1px solid rgba(255,255,255,0.05)",
                          fontSize: "13px",
                          color: "rgba(255,255,255,0.6)",
                        }}
                      >
                        ₹{amt}
                      </motion.button>
                    ))}
                  </div>
                )}

                {mode === "send" && (
                  <div>
                    <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "8px" }}>
                      NOTE (OPTIONAL)
                    </p>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Add a note"
                      className="w-full px-4 py-3 rounded-2xl outline-none"
                      style={{
                        background: "#181820",
                        border: "1px solid rgba(255,255,255,0.07)",
                        fontSize: "13px",
                        color: "#fff",
                      }}
                    />
                  </div>
                )}

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  disabled={loading || success}
                  className="w-full py-4 rounded-2xl flex items-center justify-center gap-2"
                  style={{
                    background: success
                      ? "rgba(0,214,143,0.15)"
                      : amount
                      ? "#00D68F"
                      : "rgba(255,255,255,0.06)",
                    border: success ? "1px solid rgba(0,214,143,0.3)" : "none",
                    transition: "all 0.2s ease",
                  }}
                >
                  {success ? (
                    <>
                      <CheckCircle2 size={18} color="#00D68F" strokeWidth={2} />
                      <span style={{ fontSize: "15px", color: "#00D68F" }}>Success!</span>
                    </>
                  ) : loading ? (
                    <span style={{ fontSize: "15px", color: amount ? "#000" : "rgba(255,255,255,0.3)", fontWeight: 500 }}>
                      Processing...
                    </span>
                  ) : (
                    <span
                      style={{
                        fontSize: "15px",
                        color: amount ? "#000" : "rgba(255,255,255,0.3)",
                        fontWeight: 500,
                      }}
                    >
                      {mode === "send" ? "Send Money" : "Add Money"}
                    </span>
                  )}
                </motion.button>
              </form>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
