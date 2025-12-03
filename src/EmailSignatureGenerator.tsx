import React, { useState, useRef } from "react";

export default function EmailSignatureGenerator() {
  const [formData, setFormData] = useState({
    fullName: "Nguyễn Đào Yến Nhi",
    positionVi: "Nhân viên Bộ phận Lễ tân",
    nameEn: "Nhi Dao Yen Nguyen",
    positionEn: "Staff, Front Office Department",
    companyVi: "Trường Đại học Võ Trường Toản",
    addressVi: "Quốc lộ 1A, Thạnh Xuân, Cần Thơ, Việt Nam",
    companyEn: "Vo Truong Toan University",
    addressEn: "Highway 1A, Thanh Xuan, Can Tho, Vietnam",
    phone1: "0293 3953 200",
    phone2: "0859 060 309",
    email: "ndynhigoldenera@vttu.edu.vn",
    website: "goldenera.vttu.edu.vn",
  });

  const [showPreview, setShowPreview] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const signatureRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Xóa lỗi khi người dùng bắt đầu nhập
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Kiểm tra Họ và Tên (bắt buộc)
    if (!formData.fullName || formData.fullName.trim() === "") {
      newErrors.fullName = "Vui lòng nhập Họ và Tên";
    }

    // Kiểm tra Chức vụ Tiếng Việt (bắt buộc)
    if (!formData.positionVi || formData.positionVi.trim() === "") {
      newErrors.positionVi = "Vui lòng nhập Chức vụ (Tiếng Việt)";
    }

    // Kiểm tra Email (bắt buộc)
    if (!formData.email || formData.email.trim() === "") {
      newErrors.email = "Vui lòng nhập Email";
    } else {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email =
          "Email không hợp lệ. Vui lòng nhập đúng định dạng email";
      }
    }

    setErrors(newErrors);
    return { isValid: Object.keys(newErrors).length === 0, errors: newErrors };
  };

  const generateSignature = () => {
    // Validation
    const { isValid, errors: validationErrors } = validateForm();

    if (!isValid) {
      // Scroll đến trường đầu tiên bị lỗi
      setTimeout(() => {
        const firstErrorField = Object.keys(validationErrors)[0];
        if (firstErrorField) {
          const element = document.querySelector(`[name="${firstErrorField}"]`);
          if (element) {
            (element as HTMLElement).scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
            (element as HTMLElement).focus();
          }
        }
      }, 100);
      return;
    }

    setShowPreview(true);
  };

  const copySignature = async () => {
    if (signatureRef.current) {
      try {
        // Tạo HTML email-friendly với inline styles và table structure
        const htmlContent = signatureRef.current.innerHTML;

        // Tạo email HTML với inline styles và table structure
        const emailHtml = `
          <div style="font-family: Arial, Helvetica, sans-serif; font-size: 14px; line-height: 1.6; color: #333333; max-width: 600px;">
            ${htmlContent}
          </div>
        `;

        // Tạo plain text version cho fallback
        const textContent = signatureRef.current.innerText;

        // Kiểm tra xem có phải secure context không
        const isSecureContext =
          window.isSecureContext ||
          window.location.protocol === "https:" ||
          window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1";

        console.log("Secure context:", isSecureContext);
        console.log("Protocol:", window.location.protocol);
        console.log("Hostname:", window.location.hostname);

        // Sử dụng Clipboard API hiện đại chỉ khi ở secure context
        if (isSecureContext && navigator.clipboard && window.ClipboardItem) {
          try {
            const clipboardItem = new ClipboardItem({
              "text/html": new Blob([emailHtml], { type: "text/html" }),
              "text/plain": new Blob([textContent], { type: "text/plain" }),
            });

            await navigator.clipboard.write([clipboardItem]);
            console.log("Clipboard API thành công");
          } catch (clipboardError) {
            console.log(
              "Clipboard API thất bại, chuyển sang fallback:",
              clipboardError
            );
            throw clipboardError; // Để chuyển sang fallback
          }
        } else {
          // Fallback cho insecure context hoặc trình duyệt cũ
          console.log("Sử dụng fallback method");
          const textArea = document.createElement("textarea");
          textArea.value = emailHtml;
          textArea.style.position = "fixed";
          textArea.style.left = "-999999px";
          textArea.style.top = "-999999px";
          textArea.style.opacity = "0";
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();

          const successful = document.execCommand("copy");
          document.body.removeChild(textArea);

          if (!successful) {
            throw new Error("Copy command failed");
          }
        }

        setShowToast(true);
        setTimeout(() => {
          setShowToast(false);
        }, 3000);
      } catch (err) {
        console.error("Lỗi copy: ", err);

        // Hiển thị thông báo chi tiết hơn
        const isSecureContext =
          window.isSecureContext ||
          window.location.protocol === "https:" ||
          window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1";

        if (!isSecureContext) {
          alert(
            "⚠️ Không thể copy tự động trên HTTP với IP thực.\n\n" +
              "Giải pháp:\n" +
              "1. Sử dụng HTTPS: https://172.29.128.1:3210\n" +
              "2. Hoặc bôi đen chữ ký bên dưới và nhấn Ctrl+C"
          );
        } else {
          alert(
            "⚠️ Không thể tự động copy. Vui lòng bôi đen chữ ký bên dưới và nhấn Ctrl+C (hoặc Cmd+C)"
          );
        }
      }
    }
  };

  const resetForm = () => {
    if (window.confirm("Bạn có chắc muốn xóa tất cả và làm mới?")) {
      setFormData({
        fullName: "",
        positionVi: "",
        nameEn: "",
        positionEn: "",
        companyVi: "",
        addressVi: "",
        companyEn: "",
        addressEn: "",
        phone1: "",
        phone2: "",
        email: "",
        website: "",
      });
      setShowPreview(false);
      setErrors({});
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const mauChuKy1 = (data) => {
    const {
      fullName = "Nguyễn Đào Yến Nhi",
      positionVi = "Chuyên viên Phòng Tổ chức Hành chính",
      nameEn = "Nhi Dao Yen Nguyen",
      positionEn = "Specialist, Department of Personnel and Administration",

      phone1 = "0293 3953 200",
      phone2 = "0859 060 309",
      email = "ndynhigoldenera@vttu.edu.vn",
      // website không dùng trong mẫu 2 (hiển thị cố định khác)
    } = data || {};

    return (
      <div style={{ textAlign: "left" }}>
        <div
          style={{
            fontSize: "14px",
            fontWeight: "bold",
            color: "#111827",
          }}
        >
          {fullName}
        </div>
        <div
          style={{
            fontSize: "12px",
            fontWeight: "normal",
            marginBottom: "5px",
          }}
        >
          {positionVi}
        </div>
        <div
          style={{
            fontSize: "12px",
            fontWeight: "normal",
            fontStyle: "italic",
            marginBottom: "10px",
          }}
        >
          <span style={{ fontWeight: "bold" }}>{nameEn}</span>
          <br />
          <span style={{ fontWeight: "normal" }}>{positionEn}</span>
        </div>

        <div
          style={{
            fontSize: "12px",
            fontWeight: "normal",
            marginBottom: "8px",
          }}
        >
          <span>📞 </span>
          <a
            href={`tel:${phone1?.replace(/\s/g, "")}`}
            style={{
              textDecoration: "none",
              color: "black",
            }}
          >
            {phone1}
          </a>
          {" | "}
          <span>📱 </span>
          <a
            href={`tel:${phone2?.replace(/\s/g, "")}`}
            style={{
              textDecoration: "none",
              color: "black",
            }}
          >
            {phone2}
          </a>
          <br />
          <span>✉️ </span>
          <a
            href={`mailto:${email}`}
            style={{
              color: "#2563eb",
              textDecoration: "none",
              fontWeight: "normal",
            }}
          >
            {email}
          </a>
          {" | "}
          <span>🌐 </span>
          <a
            href={"https://goldenera.vttu.edu.vn"}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "#2563eb",
              textDecoration: "none",
              fontWeight: "normal",
            }}
          >
            {"goldenera.vttu.edu.vn"}
          </a>
        </div>

        <table
          style={{
            marginBottom: "8px",
            width: "100%",
            maxWidth: "260px",
          }}
        >
          <tr>
            <td
              style={{
                height: "1px",
                backgroundColor: "#d1d5db",
                border: "none",
                padding: "0",
              }}
            ></td>
          </tr>
        </table>

        <div style={{ marginBottom: "8px" }}>
          <img
            src={`${window.location.origin}/images/logo-chu-ky-ge.png`}
            alt="Trường Đại học Võ Trường Toản"
            style={{
              maxWidth: "290px",
              height: "auto",
              display: "block",
              border: "none",
            }}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
            }}
          />
        </div>
        <table
          style={{
            marginBottom: "8px",
            width: "100%",
            maxWidth: "260px",
          }}
        >
          <tr>
            <td
              style={{
                height: "1px",
                backgroundColor: "#d1d5db",
                border: "none",
                padding: "0",
              }}
            ></td>
          </tr>
        </table>
        {/* <div>
          <img
            src="https://vttu.edu.vn/wp-content/uploads/2023/01/logo.png"
            alt="Trường Đại học Võ Trường Toản"
            style={{
              maxWidth: "300px",
              height: "auto",
              display: "block",
              border: "none",
            }}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
            }}
          />
        </div> */}
      </div>
    );
  };

  const SignaturePreview = () => {
    let mauHienTai;
    if (chonMau === "mau1") {
      mauHienTai = mauChuKy1(formData);
    }

    return (
      <div
        ref={signatureRef}
        className="max-w-2xl mx-auto"
        style={{
          fontFamily: "Arial, Helvetica, sans-serif",
          fontSize: "14px",
          lineHeight: "1.6",
          color: "#333333",
        }}
      >
        {/* Vietnamese Signature theo mẫu ảnh */}
        {mauHienTai}
      </div>
    );
  };

  const [chonMau, setChonMau] = useState("mau1");

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-purple-800 p-4 md:p-8">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            🖊️ Tạo Chữ Ký Email
          </h1>
          <p className="text-purple-100">
            Nhập thông tin của bạn và tạo chữ ký email theo mẫu
          </p>
        </div>

        {/* Sample Signature Card */}
        <div className="p-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">
              📋 Mẫu Chữ Ký Email
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Mẫu 3 */}
              <label
                className={`cursor-pointer bg-white rounded-lg shadow-md p-4 border-l-4 ${
                  chonMau === "mau1"
                    ? "border-blue-600 ring-2 ring-blue-200"
                    : "border-blue-300"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-700">Mẫu 1</h3>
                  <input
                    type="radio"
                    name="chonMau"
                    value="mau1"
                    checked={chonMau === "mau1"}
                    onChange={() => setChonMau("mau1")}
                    className="w-5 h-5 text-blue-600 accent-blue-600"
                  />
                </div>
                <hr className="mb-2" />
                <div className="max-w-md mx-auto">{mauChuKy1(formData)}</div>
              </label>
            </div>

            {/* Hiển thị mẫu đang chọn */}
            <div className="text-center mt-6 text-gray-600">
              🖋 Bạn đang chọn:{" "}
              <span className="font-semibold text-blue-600">
                {chonMau === "mau1"
                  ? "Mẫu 1"
                  : chonMau === "mau2"
                  ? "Mẫu 2"
                  : chonMau === "mau3"
                  ? "Mẫu 3"
                  : chonMau === "mau4"
                  ? "Mẫu 4"
                  : "Mẫu 1"}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid md:grid-cols-2 gap-0">
          {/* Form Section */}
          <div className="p-8 md:p-10 bg-gray-50 border-r border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-6 pb-3 border-b-4 border-purple-600">
              📝 Thông Tin Cá Nhân
            </h2>

            <div className="space-y-5 text-left">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Họ và Tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="VD: Nguyễn Đào Yến Nhi"
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 outline-none transition-all ${
                    errors.fullName
                      ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:border-purple-600 focus:ring-purple-200"
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-sm text-red-500">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Chức vụ (Tiếng Việt) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="positionVi"
                  value={formData.positionVi}
                  onChange={handleInputChange}
                  placeholder="VD: Chuyên viên Phòng Tổ chức Hành chính"
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 outline-none transition-all ${
                    errors.positionVi
                      ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:border-purple-600 focus:ring-purple-200"
                  }`}
                />
                {errors.positionVi && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.positionVi}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Tên Tiếng Anh
                </label>
                <input
                  type="text"
                  name="nameEn"
                  value={formData.nameEn}
                  onChange={handleInputChange}
                  placeholder="VD: Nhi Dao Yen Nguyen"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Chức vụ (Tiếng Anh)
                </label>
                <input
                  type="text"
                  name="positionEn"
                  value={formData.positionEn}
                  onChange={handleInputChange}
                  placeholder="VD: Specialist, Department of Personnel"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                />
              </div>
            </div>

            <h2 className="text-xl font-bold text-gray-800 mb-6 pb-3 border-b-4 border-purple-600 mt-8">
              📞 Thông Tin Liên Hệ
            </h2>

            <div className="space-y-5 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Điện thoại cố định
                  </label>
                  <input
                    type="text"
                    name="phone1"
                    value={formData.phone1}
                    onChange={handleInputChange}
                    placeholder="VD: 0293 3953 200"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Điện thoại di động
                  </label>
                  <input
                    type="text"
                    name="phone2"
                    value={formData.phone2}
                    onChange={handleInputChange}
                    placeholder="VD: 0859 060 309"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="VD: ndynhigoldenera@vttu.edu.vn"
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 outline-none transition-all ${
                    errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:border-purple-600 focus:ring-purple-200"
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-500">{errors.email}</p>
                )}
              </div>
            </div>

            <button
              onClick={generateSignature}
              className="w-full mt-8 py-4 bg-gradient-to-r from-purple-600 to-purple-800 text-white rounded-lg font-bold text-lg hover:shadow-lg hover:scale-105 transition-all"
            >
              ✨ TẠO CHỮ KÝ
            </button>
          </div>

          {/* Preview Section */}
          <div className="p-8 md:p-10 bg-white">
            <h2 className="text-xl font-bold text-gray-800 mb-6 pb-3 border-b-4 border-purple-600">
              👁️ Xem Trước Chữ Ký
            </h2>

            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 min-h-[400px]">
              {!showPreview ? (
                <div className="flex flex-col items-center justify-center h-[350px] text-gray-400 text-center">
                  <svg
                    className="w-20 h-20 mb-4 opacity-30"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7zm4-3h2v10h-2zm4 6h2v4h-2z" />
                  </svg>
                  <h3 className="text-xl font-semibold mb-2">Chưa có chữ ký</h3>
                  <p>Điền thông tin bên trái và nhấn "TẠO CHỮ KÝ"</p>
                </div>
              ) : (
                <SignaturePreview />
              )}
            </div>

            {showPreview && (
              <div className="flex gap-3 mt-6">
                <button
                  onClick={copySignature}
                  className="flex-1 py-3 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 hover:shadow-lg transition-all"
                >
                  📋 COPY CHỮ KÝ
                </button>
                <button
                  onClick={resetForm}
                  className="flex-1 py-3 bg-gray-500 text-white rounded-lg font-bold hover:bg-gray-600 hover:shadow-lg transition-all"
                >
                  🔄 LÀM MỚI
                </button>
              </div>
            )}

            <div className="text-left mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <p className="font-semibold text-gray-800 mb-2">
                💡 Cách sử dụng:
              </p>
              <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
                <li>Nhập đầy đủ thông tin vào form bên trái</li>
                <li>Nhấn "TẠO CHỮ KÝ" để xem preview</li>

                <li>Nhấn "COPY CHỮ KÝ" để copy chữ ký</li>
                <li>
                  Mở Gmail Settings → Chữ ký → Tạo mới → Đặt tên → Paste
                  (Ctrl+V)
                </li>
                <li>Chọn chữ ký mặc định vừa tạo</li>
                <li>Lưu lại và hoàn tất!</li>
                <li>Kiểm tra → Soạn thư mới xem đã xuất hiện chữ ký chưa</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {showToast && (
        <div className="fixed top-5 right-5 bg-green-500 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 animate-slide-in z-50">
          <span className="font-semibold">
            Đã copy chữ ký! Paste vào Chữ ký Gmail
          </span>
        </div>
      )}

      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
