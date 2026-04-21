import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Copy, CheckCircle2, QrCode as QrCodeIcon } from "lucide-react";
import QRCode from "qrcode";

interface Props {
  onClose: () => void;
  user: any;
}

export function ReceivePaymentModal({ onClose, user }: Props) {
  const [qrCode, setQrCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generate QR code on mount
  useEffect(() => {
    generateQRCode();
  }, [user]);

  const generateQRCode = async () => {
    setIsGenerating(true);
    try {
      // Use linked UPI ID if available, otherwise create default one
      const userUpiId = user?.linkedUpiId || user?.upiId || `${user?.phoneNumber || user?.phone || '9999999999'}@finsathi`;
      const userName = `${user?.firstName || 'User'} ${user?.lastName || ''}`.trim();
      
      // Simple UPI payment link format: upi://pay?pa=UPI_ID&pn=NAME&cu=INR
      const upiLink = `upi://pay?pa=${userUpiId}&pn=${encodeURIComponent(userName)}&cu=INR`;
      
      // Generate QR code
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
    } finally {
      setTimeout(() => setIsGenerating(false), 300);
    }
  };

  const handleCopyUPI = () => {
    const userUpiId = user?.linkedUpiId || user?.upiId || `${user?.phoneNumber || user?.phone || '9999999999'}@finsathi`;
    navigator.clipboard.writeText(userUpiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };



  const userUpiId = user?.linkedUpiId || user?.upiId || `${user?.phoneNumber || user?.phone || '9999999999'}@finsathi`;

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
        style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(12px)" }}
        onClick={onClose}
      >
        <motion.div
          key="modal"
          initial={{ y: "100%", opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: "100%", opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          className="w-full md:max-w-md rounded-t-3xl md:rounded-3xl overflow-hidden"
          style={{ 
            background: "linear-gradient(145deg, #121219 0%, #0f0f16 100%)", 
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)"
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Handle (mobile) */}
          <div className="flex justify-center pt-3 pb-1 md:hidden">
            <motion.div 
              className="w-10 h-1 rounded-full" 
              style={{ background: "rgba(255,255,255,0.2)" }}
              whileTap={{ scale: 1.2 }}
            />
          </div>

          <div className="px-6 pt-4 pb-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ 
                    background: "linear-gradient(135deg, rgba(0,214,143,0.15), rgba(0,214,143,0.05))",
                    border: "1px solid rgba(0,214,143,0.2)"
                  }}
                >
                  <QrCodeIcon size={22} color="#00D68F" strokeWidth={2} />
                </motion.div>
                <div>
                  <p style={{ fontSize: "20px", color: "#fff", fontWeight: 600 }}>Receive Payment</p>
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>Scan to pay via UPI</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
              >
                <X size={18} color="rgba(255,255,255,0.5)" strokeWidth={2} />
              </motion.button>
            </div>

            <div className="space-y-6">
              {/* QR Code Display */}
              <div className="text-center">
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "16px", fontWeight: 500 }}>
                  Scan with any UPI app
                </p>
                <div className="flex justify-center gap-2 mb-6" style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)" }}>
                  <span>📱 Google Pay</span>
                  <span>•</span>
                  <span>PhonePe</span>
                  <span>•</span>
                  <span>Paytm</span>
                </div>
                
                {qrCode && (
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                    className="inline-block p-6 md:p-8 bg-white rounded-3xl mb-6 relative"
                    style={{ boxShadow: "0 12px 48px rgba(0,214,143,0.2)" }}
                  >
                    {isGenerating && (
                      <motion.div
                        className="absolute inset-0 bg-white rounded-3xl flex items-center justify-center"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-10 h-10 border-4 border-t-transparent rounded-full"
                          style={{ borderColor: "#00D68F", borderTopColor: "transparent" }}
                        />
                      </motion.div>
                    )}
                    <img src={qrCode} alt="UPI QR Code" className="w-56 h-56 md:w-72 md:h-72" />
                    <motion.div
                      className="absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ background: "#00D68F", boxShadow: "0 4px 16px rgba(0,214,143,0.5)" }}
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <CheckCircle2 size={18} color="#000" strokeWidth={2.5} />
                    </motion.div>
                  </motion.div>
                )}

                {/* UPI ID Display */}
                <motion.div 
                  className="p-5 md:p-6 rounded-2xl" 
                  style={{ background: "#181820", border: "1px solid rgba(255,255,255,0.08)" }}
                  whileHover={{ borderColor: "rgba(0,214,143,0.2)" }}
                >
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginBottom: "12px", letterSpacing: "0.5px", fontWeight: 500, textAlign: "center" }}>
                    YOUR UPI ID
                  </p>
                  <div className="flex flex-col md:flex-row items-center justify-center gap-3">
                    <p style={{ fontSize: "15px", color: "#00D68F", fontFamily: "monospace", fontWeight: 500, wordBreak: "break-all", textAlign: "center" }}>
                      {userUpiId}
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={handleCopyUPI}
                      className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: copied ? "rgba(0,214,143,0.2)" : "rgba(0,214,143,0.1)" }}
                    >
                      <AnimatePresence mode="wait">
                        {copied ? (
                          <motion.div
                            key="check"
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 180 }}
                          >
                            <CheckCircle2 size={16} color="#00D68F" strokeWidth={2.5} />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="copy"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                          >
                            <Copy size={16} color="#00D68F" strokeWidth={2} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                  {user?.linkedUpiId && (
                    <motion.p 
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{ fontSize: "11px", color: "#00D68F", marginTop: "10px", textAlign: "center" }}
                    >
                      ✓ Using your linked UPI ID
                    </motion.p>
                  )}
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
