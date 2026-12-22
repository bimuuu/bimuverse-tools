# Project Specification: Cobbleverse Toolkit (V1 MVP)

> **Purpose:** เอกสารสรุปข้อกำหนด โครงสร้าง และแผนงานสำหรับส่งต่อให้ AI Agent ใช้พัฒนาเว็บไซต์เครื่องมือประกอบการเล่น **Cobbleverse** โดยยึดตามขอบเขต (Scope) ที่ล็อกไว้แล้วอย่างเคร่งครัด

## 1. Project Overview & Goals

เว็บแอปพลิเคชันแบบ **3 หน้าหลัก (Three-Page Architecture)** สำหรับผู้เล่น Cobbleverse เพื่อ:

1. ค้นหาแหล่งเกิดโปเกม่อน (Spawn Lookup)

2. ส่องและวิเคราะห์ทีมเทรนเนอร์สายท้าทาย (Trainer Scouting Sheet)

3. ตรวจสอบตารางธาตุและวิเคราะห์ธาตุผสม (Type Chart & Dual-Type Analyzer)

### Core Loop (Cross-linking)

```
หน้า 2 (Trainer Scouting) หรือ หน้า 3 (Type Chart) → ดูธาตุที่ชนะทาง / แพ้ทาง
→ คลิกป้ายธาตุนั้น → กระโดดไปหน้า 1 (Spawn Lookup) พร้อมตั้งค่าตัวกรอง "ธาตุ (Type)" ให้อัตโนมัติ

```

## 2. Strict Scope Boundaries

### ✅ In Scope (V1 MVP)

* **หน้า 1: คลังโปเกม่อน & จุดเกิด (Spawn Lookup)**

  * ช่องค้นหาด้วยชื่อโปเกม่อน

  * ตัวกรอง 3 มิติ (Multi-filter): **ความหายาก (Rarity)**, **ไบโอม (Biome)**, **ธาตุ (Type)**

  * แถบแสดงตัวกรองที่ใช้อยู่ (**Active Filter Chips**) พร้อมปุ่ม Reset/Clear

  * การ์ดแสดงผล: **รูปโปเกม่อนขนาดปานกลาง (Medium Sprite)**, ชื่อ, ธาตุ, ระดับความหายาก, ไบโอมจุดเกิด, เงื่อนไขพิเศษ (เวลา/อากาศ/ความสูง Y/ตกปลา/โครงสร้าง), และป้ายฟอร์มพิเศษ (ถ้ามี)

* **หน้า 2: เทรนเนอร์ที่ต้องรับมือ (Trainer Scouting)**

  * **Mode Switcher:** Default Cobbleverse, Tough Gyms, Hell Mode, Tough Triples, Hell Mode Triples

  * **Region Tabs:** Kanto, Johto, Hoenn, Sinnoh *(ออกแบบโครงสร้างให้เพิ่มภูมิภาคใหม่ได้ง่าย)*

  * **Master–Detail Layout:**

    * *ฝั่งซ้าย (Master):* รายชื่อเทรนเนอร์เรียงตามลำดับการสู้ (`Gym Leaders → Elite Four → Champion`)

    * *ฝั่งขวา (Detail):* สรุปธาตุที่ทีมนี้แพ้ทางบ่อย + การ์ดโปเกม่อนในทีม 6 ตัว (Grid 2×3)

  * **ข้อมูลต่อตัวในทีม:** **รูปโปเกม่อนขนาดปานกลาง (Medium Sprite)**, ชื่อ, ธาตุ, ไอเทมที่ถือ, อบิลิตี้, ท่า 4 ท่า, ค่าพลังพื้นฐานคร่าวๆ (Base Stats / Role), และป้าย **ธาตุที่ชนะทาง (**$\times 2$ **/** $\times 4$**)** ที่คลิกข้ามไปหน้า 1 ได้

* **หน้า 3: ตารางธาตุ & วิเคราะห์ธาตุผสม (Type Chart & Dual-Type Analyzer)**

  * **โซนที่ 1: ตัวช่วยคำนวณธาตุคู่ (Dual-Type Calculator — Defensive Matchup)**

    * กดเลือกได้ **1 หรือ 2 ธาตุ** (ธาตุหลัก + ธาตุรอง)

    * สรุปผลแยกกลุ่มตามตัวคูณดาเมจ (**Multiplier Tiers**): แพ้หนัก ($\times 4$), แพ้ ($\times 2$), ปกติ ($\times 1$), ต้าน ($\times 0.5$), ต้านหนัก ($\times 0.25$), และไม่เข้า ($\times 0$)

    * คลิกที่ป้ายธาตุในผลลัพธ์เพื่อกระโดดไปกรองหาโปเกม่อนธาตุนั้นใน **หน้า 1** ได้

  * **โซนที่ 2: ตารางธาตุรวม (Type Effectiveness Matrix)**

    * ตาราง 18×18 มาตรฐาน แสดงตัวคูณระหว่างธาตุโจมตีและธาตุป้องกันครบจบในหน้าเดียว

* **Global Navigation & i18n:**

  * Header ค้างด้านบน: ชื่อเว็บ, ปุ่มสลับหน้า (`คลังโปเกม่อน` | `เทรนเนอร์` | `ตารางธาตุ`), และปุ่มสลับภาษา **`TH | EN` (Language Toggle)**

  * **ขอบเขต i18n:** แปลเฉพาะคำบน UI (Labels, ปุ่ม, เมนู, ตัวกรอง) ส่วนชื่อเฉพาะของโปเกม่อน, ท่า, อบิลิตี้, ไอเทม และไบโอม **คงเป็นภาษาอังกฤษ** ตามตัวเกม

### ❌ Out of Scope (ห้ามทำใน V1)

* **Extra Paradox Mons** (ตั้งใจตัดออกเพื่อเก็บเป็นเซอร์ไพรส์ในเกม)

* ระบบคำนวณดาเมจแบบละเอียด (Damage Calculator)

* ข้อมูลเชิงลึกสไตล์ PokemonDB เต็มรูปแบบ (สายวิวัฒนาการ, วิธีบรีด, Egg Groups, Moveset ทั้งหมด)

* ระบบจำลองการต่อสู้ หรือระบบจัดทีมของผู้เล่นเอง

## 3. Data Sources & Normalization Strategy

| แหล่งข้อมูล | บทบาท | หมายเหตุสำคัญ | 
| ----- | ----- | ----- | 
| **Lumyverse** (`all-pokemon-spawn-in-cobbleverse`) | Source of Truth หน้า 1 (Spawn Table) | เก็บชื่อ, ไบโอม, Rarity, เงื่อนไขพิเศษ, ฟอร์มพิเศษ | 
| **4 ไฟล์ PokePaste Lists** (`Hell Mode`, `Tough Gyms`4. UI / Wireframe Layout Rules  * **Header (Global):** `[Logo / Title]` | `[Spawn Lookup]` `[Trainers]` `[Type Chart]` | `[TH | EN]`  * **Image Sizing Rule:** ปรับขนาดรูปโปเกม่อน (Sprites) ในการ์ดทั้ง **หน้า 1** และ **หน้า 2** ให้อยู่ระดับ **ปานกลาง (Medium)** เพื่อให้เห็นรายละเอียดชัดเจนโดยไม่กินพื้นที่การ์ดจนเกินไป  * **Page 1 (Spawn Lookup):**    1. Search Bar + 3 Dropdown Filters (`Rarity`, `Biome`, `Type`)    2. Active Filter Chips + `Reset` Button    3. Responsive Card Grid  * **Page 2 (Trainer Scouting):**    1. Top Controls: `Mode Switcher` → `Region Tabs`    2. Desktop: Split View (`Left: Trainer List` / `Right: Team Details + 2×3 Pokemon Cards`)    3. Mobile: Responsive Stacking (`Top: Trainer Selector` / `Bottom: Team Details`)  * **Page 3 (Type Chart & Dual-Type Analyzer):**    1. Top Section: `Dual-Type Calculator` (เลือก 1–2 ธาตุ → แสดงกลุ่มตัวคูณ $$\times 4, \times 2, \times 1, \times 0.5, \times 0.25, \times 0$$)    2. Bottom Section: `18×18 Type Effectiveness Matrix` (รองรับการเลื่อนแนวนอนบนหน้าจอมือถือ)  * **Visual Hygiene:** ไม่แสดงข้อความ 2 ภาษาซ้อนกันบนการ์ด ให้ใช้การกดสลับผ่าน `TH | EN` Toggle เท่านั้น  ## 5. Recommended Execution Phases for AI Agent  1. **Phase 1 — Data Preparation & Normalization**     * แปลงข้อมูลจุดเกิด (Lumyverse) และข้อมูลเทรนเนอร์ (5 โหมด × 4 ภูมิภาค) ให้อยู่ในรูปแบบที่สม่ำเสมอ     * เติมรูป, ธาตุ และ Base Stats จาก PokéAPI และจัดการเรื่อง Fallback สำหรับฟอร์มพิเศษ     * เตรียมข้อมูลตารางธาตุ 18×18 มาตรฐานสำหรับหน้า 3  2. **Phase 2 — Core Skeleton & Navigation**     * วางโครงสร้าง 3 หน้าหลัก, Header Navigation และระบบสลับภาษา `TH | EN`  3. **Phase 3 — Page 1 (Spawn Lookup)**     * ทำระบบค้นหาชื่อ, ตัวกรอง 3 มิติ (`Rarity`, `Biome`, `Type`), Active Filter Chips และการแสดงผลการ์ดพร้อมรูปขนาดปานกลาง  4. **Phase 4 — Page 2 (Trainer Scouting)**     * ทำ Mode Switcher, Region Tabs, รายชื่อเทรนเนอร์เรียงตามลำดับการสู้ และการกางการ์ดทีม 6 ตัว (รูปขนาดปานกลาง) พร้อมคำนวณธาตุแพ้ทาง ($$\times 2$$ / $$\times 4$$)  5. **Phase 5 — Page 3 (Type Chart & Dual-Type Analyzer)**     * ทำระบบเลือก 1–2 ธาตุเพื่อคำนวณ Defensive Matchup แยกตาม Multiplier Tiers และตาราง 18×18  6. **Phase 6 — Cross-linking & Responsive Polish**     * เชื่อม Core Loop: คลิกธาตุชนะทาง/แพ้ทางจากหน้า 2 และหน้า 3 → เปิดหน้า 1 พร้อมติดตัวกรองธาตุนั้นให้อัตโนมัติ     * ตรวจสอบการแสดงผลบนหน้าจอมือถือ (Responsive Stacking และตารางเลื่อนแนวนอน) รวมถึงทดสอบความถูกต้องของตัวกรองทั้งหมด, `Tough Triples`, `Hell Mode Triples`) | Source of Truth หน้า 2 (Doctors AIO Series) | รวม 4 โหมด × 52 เทรนเนอร์ = 208 ทีม | 
| **ข้อมูล Default Cobbleverse (จากผู้ใช้)** | Source of Truth หน้า 2 (โหมด Default) | ต้องจัดโครงสร้างให้เหมือนกับ 4 โหมดข้างต้น | 
| **PokéAPI** (`https://pokeapi.co/`) | Data Enrichment Source | ใช้เติม **รูป (Sprites)**, **ธาตุ (Types)**, และ **Base Stats** | 
| **Standard 18-Type Chart** | Source of Truth หน้า 3 | ใช้ตารางความแพ้ทาง-ชนะทางมาตรฐาน ไม่ต้องดึง API เพิ่ม | 

### Known Data Issues to Check

1. ในไฟล์ `Tough_Gyms_PokePaste_Links.txt` (ภูมิภาค Hoenn) ชื่อ **Brawly** ถูกพิมพ์เป็น **`Rudi`** ให้ตรวจสอบและทำให้ตรงกันกับชุดข้อมูลอื่น

2. ฟอร์มพิเศษเฉพาะของ Cobbleverse (เช่น ฟอร์มที่ไม่มีในเกมหลัก) อาจไม่มีรูปใน PokéAPI ให้เตรียม Fallback Placeholder ไว้

## 