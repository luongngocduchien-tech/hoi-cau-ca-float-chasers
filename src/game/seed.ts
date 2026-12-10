// Dữ liệu mẫu của hội: 4 hồ câu, các loài cá và toàn bộ vật tư câu cá.
// Dùng khi chưa đọc được dữ liệu từ máy chủ, và là nội dung khởi tạo trên máy chủ.

export type LakeSeed = { name: string; capacity: number; stocked: number };
export type SpeciesSeed = {
  name: string;
  min_kg: number;
  max_kg: number;
  price: number;
  power: number;
  chance: number;
  points: number;
};
export type TackleSeed = {
  slot: string;
  name: string;
  price: number;
  blurb: string;
  progress_rate: number;
  tension_rate: number;
  bite_window: number;
  rare_boost: number;
};

export const TOTAL_LAKE_POINTS = 50000;

export const LAKES: LakeSeed[] = [
  { name: "Hồ 1 – Bờ Tre", capacity: 12500, stocked: 8000 },
  { name: "Hồ 2 – Đầm Sen", capacity: 12500, stocked: 6500 },
  { name: "Hồ 3 – Ao Bèo", capacity: 12500, stocked: 5000 },
  { name: "Hồ 4 – Hồ Thi Đấu", capacity: 12500, stocked: 4000 },
];

export const SPECIES: SpeciesSeed[] = [
  { name: "Cá rô phi", min_kg: 0.2, max_kg: 1.2, price: 45, power: 0.8, chance: 30, points: 1 },
  { name: "Cá diếc", min_kg: 0.1, max_kg: 0.6, price: 80, power: 0.6, chance: 12, points: 1 },
  { name: "Cá mè", min_kg: 0.8, max_kg: 5.0, price: 35, power: 1.1, chance: 18, points: 2 },
  { name: "Cá chép", min_kg: 0.5, max_kg: 4.0, price: 70, power: 1.2, chance: 22, points: 2 },
  { name: "Cá trắm cỏ", min_kg: 1.0, max_kg: 8.0, price: 60, power: 1.6, chance: 15, points: 4 },
  { name: "Cá lăng", min_kg: 2.0, max_kg: 12.0, price: 150, power: 2.2, chance: 3, points: 8 },
  { name: "Cá trê", min_kg: 0.3, max_kg: 2.5, price: 90, power: 1.0, chance: 10, points: 2 },
  { name: "Cá lóc", min_kg: 0.5, max_kg: 3.5, price: 120, power: 1.4, chance: 8, points: 3 },
  { name: "Cá chim", min_kg: 0.4, max_kg: 2.0, price: 100, power: 0.9, chance: 8, points: 2 },
  { name: "Cá koi", min_kg: 1.0, max_kg: 6.0, price: 250, power: 1.8, chance: 2, points: 10 },
];

export const TACKLE: TackleSeed[] = [
  { slot: "rod", name: "Cần Tre Làng 3m6", price: 0, blurb: "Cần quen tay của hội.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "rod", name: "Cần Carbon 4m5", price: 700, blurb: "Nhẹ và cứng, kéo cá nhanh hơn.", progress_rate: 1.35, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "rod", name: "Cần Luxury 5m", price: 1800, blurb: "Cần thi đấu, kéo cá nhanh gần gấp đôi.", progress_rate: 1.7, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "rod", name: "Cần Thi Đấu 6m", price: 3500, blurb: "Cần dài nhất hội, kéo cá to nhẹ tênh.", progress_rate: 2.0, tension_rate: 0.9, bite_window: 1.6, rare_boost: 0.1 },

  { slot: "line", name: "Dây Trục 1.5", price: 0, blurb: "Dây thường, dễ căng khi cá lớn giãy.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "line", name: "Dây Trục 2.0", price: 400, blurb: "Dày hơn, dây căng chậm hơn 20%.", progress_rate: 1.0, tension_rate: 0.8, bite_window: 1.4, rare_boost: 0 },
  { slot: "line", name: "Dây Lụa Kevlar", price: 1200, blurb: "Rất dai, cá lớn khó làm đứt thẻo.", progress_rate: 1.0, tension_rate: 0.6, bite_window: 1.4, rare_boost: 0 },
  { slot: "line", name: "Dây Titanium 0.8", price: 2200, blurb: "Dây sợi titanium, gần như không đứt.", progress_rate: 1.05, tension_rate: 0.45, bite_window: 1.4, rare_boost: 0 },

  { slot: "float", name: "Phao Nano 1.2g", price: 0, blurb: "Phao nhẹ, phải giật nhanh tay.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "float", name: "Phao Nano 2.0g", price: 300, blurb: "Nhìn rõ hơn, có 2 giây để giật.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 2.0, rare_boost: 0 },
  { slot: "float", name: "Phao Điện Tử", price: 900, blurb: "Sáng đèn, có gần 3 giây để giật cần.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 2.8, rare_boost: 0 },
  { slot: "float", name: "Phao Cao Cấp 3.5g", price: 1500, blurb: "Phao thi đấu, báo cá ăn cực nhạy.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 3.4, rare_boost: 0.05 },

  { slot: "bait", name: "Mồi Cơm Trắng", price: 0, blurb: "Mồi căn bản, cá nhỏ ăn nhiều.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "bait", name: "Mồi Trứng Muối", price: 200, blurb: "Thơm, kéo thêm cá nhỉnh hơn.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0.35 },
  { slot: "bait", name: "Mồi Hương Đặc Biệt", price: 700, blurb: "Bí quyết của hội, cá hiếm ăn mạnh.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0.8 },
  { slot: "bait", name: "Mồi Giun Nhật", price: 1100, blurb: "Giun tươi, cá lớn không chối.", progress_rate: 1.05, tension_rate: 1.0, bite_window: 1.6, rare_boost: 0.95 },
  { slot: "bait", name: "Mồi Bo Siêu Lây", price: 1600, blurb: "Lây cực nhanh, cả hồ dồn về.", progress_rate: 1.1, tension_rate: 1.0, bite_window: 1.8, rare_boost: 1.2 },

  { slot: "hook", name: "Lưỡi Câu Số 5", price: 0, blurb: "Lưỡi thường, cá nhỏ ăn tiện.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "hook", name: "Lưỡi Móng Gar 7", price: 350, blurb: "Móc chắc, cá hiếm khó nhả.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0.25 },
  { slot: "hook", name: "Lưỡi Cao Cấp 9", price: 950, blurb: "Lưỡi bén, cá to dính là ăn.", progress_rate: 1.05, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0.55 },

  { slot: "sinker", name: "Chì Nhỏ 3g", price: 0, blurb: "Chì nhẹ, thả mồi tự nhiên.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "sinker", name: "Chì Dẹt 8g", price: 250, blurb: "Giữ mồi ổn định, dây chùng hơn.", progress_rate: 1.0, tension_rate: 0.9, bite_window: 1.4, rare_boost: 0 },
  { slot: "sinker", name: "Chì Xoắn 15g", price: 600, blurb: "Chìm nhanh, giữ cá lớn tốt.", progress_rate: 1.0, tension_rate: 0.8, bite_window: 1.5, rare_boost: 0 },

  { slot: "net", name: "Rọng Vải Thường", price: 0, blurb: "Rọng vải để cá còn sống.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "net", name: "Rọng Sắt 80cm", price: 500, blurb: "Rọng chắc, kéo cá vào bờ nhanh hơn.", progress_rate: 1.15, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0 },
  { slot: "net", name: "Rọng Thi Đấu 1m2", price: 1400, blurb: "Rọng lớn, cá to lên bờ dễ hơn.", progress_rate: 1.3, tension_rate: 1.0, bite_window: 1.5, rare_boost: 0.05 },

  { slot: "accessory", name: "Kệ Cần Inox", price: 400, blurb: "Kệ cần chắc, không trễ mất phao.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.8, rare_boost: 0 },
  { slot: "accessory", name: "Dù Câu Lớn", price: 650, blurb: "Mát tay ngồi lâu, cá ăn đều hơn.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 1.7, rare_boost: 0.1 },
  { slot: "accessory", name: "Đèn LED Ultra", price: 800, blurb: "Câu đêm rõ phao, giật kịp hơn.", progress_rate: 1.0, tension_rate: 1.0, bite_window: 2.1, rare_boost: 0 },
  { slot: "accessory", name: "Máy Bơm Ôxy", price: 900, blurb: "Cá trong rọng khỏe, bán được giá.", progress_rate: 1.1, tension_rate: 1.0, bite_window: 1.4, rare_boost: 0.15 },
  { slot: "accessory", name: "Thùng Câu Đứng", price: 1200, blurb: "Đủ đồ nghề, cá hiếm về nhiều.", progress_rate: 1.05, tension_rate: 0.95, bite_window: 1.8, rare_boost: 0.3 },
];
