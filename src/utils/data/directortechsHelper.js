const axios = require("axios");

const directortechs_token = process.env.DIRECTORTECHS_API_KEY;
const directortechs_base_url = process.env.DIRECTORTECHS_BASE_URL || "https://directortechs.com";

/**
 * DirectorTechs API Helper
 * Used for AIRTEL Corporate Gifting data plans (same MSORG request format as Cool-Sub)
 */
class DirectorTechsHelper {
  static getHeaders() {
    return {
      "Content-Type": "application/json",
      "Authorization": `Token ${directortechs_token}`,
    };
  }

  /**
   * Purchase data via DirectorTechs
   * @param {number} network - 1=MTN, 2=GLO, 3=9MOBILE, 4=AIRTEL
   * @param {number} plan_id - plan id from DirectorTechs
   * @param {string} phone - phone number
   */
  static async purchaseData(network, plan_id, phone) {
    try {
      console.log("DIRECTORTECHS REQUEST:", { network, plan_id, phone });

      const response = await axios.post(
        `${directortechs_base_url}/api/data/`,
        {
          network: network,
          mobile_number: phone,
          plan: plan_id,
          Ported_number: false,
        },
        { headers: this.getHeaders() }
      );

      console.log("DIRECTORTECHS RESPONSE:", response.data);

      const data = response.data;
      const status = String(data.Status || data.status || "").toLowerCase();

      if (status === "successful" || status === "success") {
        return {
          error: false,
          response: data,
          message: data.api_response || data.message || `Data purchase successful for ${phone}`,
        };
      }
      return {
        error: true,
        status: 400,
        message: data.api_response || data.error || data.message || data.Status || "Data purchase failed",
      };
    } catch (error) {
      console.log("DIRECTORTECHS ERROR:", error?.response?.data || error.message);
      const body = error?.response?.data;
      return {
        error: true,
        status: 400,
        message: body?.api_response || body?.error || body?.message || "Data purchase failed",
      };
    }
  }
}

// DirectorTechs AIRTEL Corporate Gifting size map (Network ID = 4)
const directortechs_airtel_size_map = (size) => {
  const f_size = size.trim().toLowerCase().replace(/\.0\s*/g, "").replace(/\s+/g, "");
  let error = false, plan_id;

  switch (f_size) {
    // Wallet prices as of Dec 2026 (API user price)
    case "200mb": plan_id = 537; break; // 200MB Monthly ₦85
    case "300mb": plan_id = 530; break; // 300MB 7 days ₦145
    case "500mb": plan_id = 536; break; // 500MB Monthly ₦206
    case "1gb":   plan_id = 529; break; // 1GB Monthly ₦410
    case "2gb":   plan_id = 531; break; // 2GB Monthly ₦820
    case "3gb":   plan_id = 532; break; // 3GB Monthly ₦1,230
    case "5gb":   plan_id = 533; break; // 5GB Monthly ₦2,050
    case "10gb":  plan_id = 534; break; // 10GB Monthly ₦4,100
    case "15gb":  plan_id = 535; break; // 15GB Monthly ₦6,150
    default: error = true;
  }
  return { error, plan_id };
};

module.exports = { DirectorTechsHelper, directortechs_airtel_size_map };
