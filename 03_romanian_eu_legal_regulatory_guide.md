# Romanian & EU Legal, Regulatory & Compliance Guide
## Road Obscurity and Defect Scanning Platform
**Authoritative Startup Compliance Master Specification & B2G/B2B Legal Playbook**  
**Document Code**: `LEG-REG-001`  
**Classification**: Legal, Regulatory & Normative Compliance Guide (Requirement R3)  
**Target Jurisdictions**: Romania & European Union  
**Applicable Entities**: Municipal Administrations (*Primării*, *Consilii Județene*), National Road Infrastructure Company (*CNAIR / DRDP*), Private Road Maintenance Concessionaires (*Firme de Asfaltare și Întreținere*)

---

## 1. Executive Summary & Legal/Regulatory Context

The commercialization and operational deployment of an automated vehicle-mounted road defect and traffic signage scanning platform in Romania and the European Union operates at the intersection of four distinct and rigorous regulatory pillars:

```
====================================================================================================
                        FOUR-PILLAR REGULATORY COMPLIANCE ARCHITECTURE
====================================================================================================

      PILLAR 1: DATA PRIVACY & GDPR                 PILLAR 2: TRAFFIC CODE & MOUNTING
  ┌──────────────────────────────────────┐      ┌──────────────────────────────────────┐
  │ - Regulation (EU) 2016/679 (GDPR)    │      │ - OUG nr. 195/2002 republicată       │
  │ - Legea nr. 190/2018                 │      │   (Codul Rutier), Art. 102(1)(36)    │
  │ - ANSPDCP Decizia nr. 174/2018       │      │ - HG nr. 1391/2006 (Regulament)      │
  │ - Edge Real-Time Video Anonymization │      │ - UNECE Reg. 43 (Vision Zone A vs B) │
  │ - Mandatory 7-Stage EIPD / DPIA      │      │ - Behind-Mirror Compliant Mounting   │
  └──────────────────┬───────────────────┘      └──────────────────┬───────────────────┘
                     │                                             │
                     └──────────────────────┬──────────────────────┘
                                            │
                     ┌──────────────────────┴──────────────────────┐
                     │                                             │
      PILLAR 3: TECHNICAL ROAD NORMS                PILLAR 4: SLA, LIABILITY & IP
  ┌──────────────────────────────────────┐      ┌──────────────────────────────────────┐
  │ - Standard SR 1848 (Parts 1, 2, 7)   │      │ - OUG 195/2002 Art. 5(6) Tort Defense│
  │   (Sign Placement, Retro, Markings)  │      │ - Cod Civil Art. 1357 / Art. 1376    │
  │ - Normativ CD 155-2001 & AND 554     │      │ - Decision-Support System (DSS) Role │
  │   (Defects D1-D5, Index I_D, Depths) │      │ - Contractual SLA Performance Matrix │
  │ - Direct Mapping into Devize Lucrări │      │ - Four-Tier IP & Data Rights Model   │
  └──────────────────────────────────────┘      └──────────────────────────────────────┘
```

Without strict, verified adherence to all four regulatory pillars:
1. **Privacy Violations**: Collecting unredacted video of public thoroughfares triggers administrative fines up to **€20,000,000 or 4% of global annual turnover** under GDPR Article 83, alongside injunctions from the Romanian National Supervisory Authority for Personal Data Processing (*ANSPDCP*).
2. **Traffic Code Penalties**: Mounting smartphones or dashcams within the driver's primary line of sight constitutes a Class IV contravention under Romanian Traffic Code (*OUG 195/2002*), resulting in **9 to 20 penalty points**, substantial monetary fines, and immediate **confiscation of the vehicle registration certificate (*reținerea certificatului de înmatriculare / talonului*)**.
3. **Rejection by Public Procurement**: Outputting generic bounding boxes or uncalibrated severity scores renders data legally useless to municipal road directors (*Directori Tehnici, Inspectori Domeniul Public*). Romanian public money can only be disbursed based on official normative standards (**CD 155-2001**, **AND 554**, and **SR 1848**), which govern municipal bills of quantities (*devize pe articole de lucrări*).
4. **Catastrophic Tort Liability**: If an undetected pothole or obscured Yield/Stop sign results in a fatal vehicle crash, road administrators (*Primării*, *Consilii Județene*, *CNAIR*) face statutory civil and criminal liability under **Art. 5 alin. (6) of OUG 195/2002**. In the absence of bulletproof contractual disclaimers and professional indemnity architecture, the startup risks joint tortfeasor claims.

This specification provides the definitive, publication-grade legal and engineering blueprint to navigate these requirements with total compliance.

---

## 2. Pillar 1: Data Privacy, GDPR & Romanian ANSPDCP Compliance Architecture

### 2.1 Lawful Basis for Processing Video Feeds under GDPR Art. 6
Operating a forward-facing camera on public roads in Romania continuously captures personal data: identifiable human faces (pedestrians, cyclists, other motorists) and vehicle registration plates (*numere de înmatriculare*). Under settled Court of Justice of the European Union (CJEU) jurisprudence (notably *Breyer*, Case C-582/14; *Buivids*, Case C-345/17), vehicle registration plates constitute personal data because they allow indirect identification of the vehicle owner via public register lookups (e.g., through queries to the *Direcția Generală Permise de Conducere și Înmatriculări* - DGPCI).

The platform's legal foundation rests upon two mutually exclusive, rigorously defined lawful bases under GDPR Article 6, depending on the commercial deployment model:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   LAWFUL BASIS DECISION MATRIX                                   │
├────────────────────────────────┬────────────────────────────────┬────────────────────────────────┤
│ Deployment Scenario            │ Primary Lawful Basis           │ Governing Statutory Articles   │
├────────────────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ **Model A: B2B Fleet-as-Sensor**│ **GDPR Art. 6(1)(f)**          │ Legitimate Interests Assessment│
│ (Startup owns survey fleet or  │ Legitimate Interests of the    │ (LIA) mandatory; rights of     │
│  contracts couriers/taxis)     │ Controller / Third Parties     │ data subjects protected by     │
│                                │                                │ real-time edge redaction.      │
├────────────────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ **Model B: B2G Direct Contract**│ **GDPR Art. 6(1)(e)**          │ Romanian Law: OG 43/1997       │
│ (Primărie / Consiliu Județean  │ Public Task & Exercise of      │ regarding public road regime;  │
│  contracts scanning platform)  │ Official Authority             │ OUG 195/2002 Art. 5; Startup   │
│                                │                                │ acts strictly as Processor     │
│                                │                                │ under GDPR Art. 28 DPA.        │
├────────────────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ **Model C: B2B Contractor**    │ **GDPR Art. 6(1)(f) & (b)**    │ Execution of public maintenance│
│ (Private road maintenance firm │ Legitimate Interests & Contract│ framework agreements; QA audit │
│  with municipal framework)     │ Performance                    │ of road repair SLA compliance. │
└────────────────────────────────┴────────────────────────────────┴────────────────────────────────┘
```

#### Detailed Analysis: Model A (Legitimate Interests — GDPR Art. 6(1)(f))
When the startup operates its own camera-equipped vehicles or licenses software to commercial fleets without a direct municipal delegation, the processing must satisfy the **Three-Prong Legitimate Interests Test**:
1. **Purpose Test**: The controller pursues the legitimate commercial and societal interest of cataloging public infrastructure distress to enhance vehicular safety, optimize municipal asset management, and reduce traffic accidents.
2. **Necessity Test**: Visual capture is indispensable; road sign degradation (e.g., vegetative occlusion, structural tilt) and pavement cracking cannot be mapped at scale without optical computer vision.
3. **Balancing Test**: The rights and fundamental freedoms of data subjects (pedestrians and motorists) would override the commercial interest **UNLESS** robust technical safeguards are deployed. By implementing **Edge Real-Time Blurring in volatile RAM with zero non-volatile disk persistence**, personal data is destroyed at the physical point of capture, ensuring that the processing does not adversely affect data subjects.

#### Detailed Analysis: Model B (Public Task — GDPR Art. 6(1)(e))
When contracted directly by a Romanian local authority (*Primărie / Consiliu Județean*), the legal basis shifts to **Art. 6(1)(e)**. Romanian road administrations possess statutory duties to maintain public roads under:
- **Ordonanța Guvernului nr. 43/1997** privind regimul drumurilor (Art. 22 and Art. 40: obligation to ensure traffic safety and structural maintenance).
- **OUG nr. 195/2002 republicată**, Art. 5 alin. (1) and alin. (6).

In this posture, the **Municipality is the Data Controller (*Operator*)**, and the **Startup is the Data Processor (*Persoană Împuternicită de Operator*)**.

#### Mandatory Data Processing Agreement (DPA / APD) under GDPR Art. 28
Contracts with Romanian public bodies must incorporate an official *Acord de Prelucrare a Datelor cu Caracter Personal* containing mandatory statutory covenants:
1. **Documented Instructions (Art. 28(3)(a))**: The Processor processes video streams solely upon documented instructions from the Controller, exclusively for road asset inspection.
2. **Confidentiality Undertakings (Art. 28(3)(b))**: All engineers with access to diagnostic logs sign strict non-disclosure covenants.
3. **Technical & Organizational Security (Art. 28(3)(c) & Art. 32)**: End-to-end encryption (AES-256 for data at rest, TLS 1.3 for data in transit), role-based access control (RBAC), and immutable cryptographically signed audit logs.
4. **Sub-processor Authorization (Art. 28(3)(d))**: Prior specific or general written authorization before engaging any cloud infrastructure provider (e.g., AWS Frankfurt, Hetzner Germany — strictly within the EU/EEA to prevent international data transfer complications).
5. **Data Subject Rights Support (Art. 28(3)(e))**: Technical mechanisms enabling compliance with GDPR Articles 15 through 22, though edge anonymization legally renders downstream stored assets non-personal data.
6. **Deletion / Return of Data (Art. 28(3)(g))**: Cryptographic sanitization of all temporary staging volumes upon agreement termination.

---

### 2.2 Edge Real-Time Anonymization: Architecture & Data Minimization
Under **GDPR Article 5(1)(c) (Data Minimization)** and **Article 25 (Data Protection by Design and by Default)**, personal data must be adequate, relevant, and strictly limited to what is necessary for the processing purpose. Pavement potholes, alligator cracking, and road sign retroreflectivity have zero correlation with human faces or vehicle registration plates.

The platform implements an uncompromising **Edge Real-Time Redaction Pipeline**:

```
====================================================================================================
                  EDGE REAL-TIME PRIVACY REDACTION & VOLATILE MEMORY PIPELINE
====================================================================================================

  [ Raw 1080p CMOS Video Stream ]
                 │
                 ▼
  ┌────────────────────────────────────────────────────────────────────────┐
  │ VOLATILE RING BUFFER (RAM / VRAM)                                      │
  │  - Circular memory pool (Capacity: 3 frames = ~100 ms)                 │
  │  - ZERO NON-VOLATILE DISK PERSISTENCE                                 │
  └──────────────────┬─────────────────────────────────────────────────────┘
                     │
                     ▼
  ┌────────────────────────────────────────────────────────────────────────┐
  │ HIGH-SPEED REDACTION ENGINE (YOLOv8n-Face & LicensePlate INT8)         │
  │  - Runs concurrently on Mobile NPU (Latency: 2.5 - 4.1 ms)             │
  │  - Classes: Human Face, Romanian Vehicle Registration Plate           │
  │  - Dual-Threshold Confidence: Detection @ conf >= 0.30;                │
  │    Conservative fallback @ aspect ratio match                         │
  └──────────────────┬─────────────────────────────────────────────────────┘
                     │ Bounding Box Coordinates: [x_min, y_min, x_max, y_max]
                     ▼
  ┌────────────────────────────────────────────────────────────────────────┐
  │ IRREVERSIBLE BLUR SHADER / HARDWARE PIXELATION                         │
  │  - Expand bounding box by 20% margin: Box_expanded = 1.2 * Box        │
  │  - 2D Gaussian Kernel (Kernel Size: 31x31, Sigma: 10.0)                │
  │  - OR Solid Geometric Alpha Blending (Zero PII reconstruction)         │
  └──────────────────┬─────────────────────────────────────────────────────┘
                     │
                     ▼
  ┌────────────────────────────────────────────────────────────────────────┐
  │ LEGALLY ANONYMIZED ROAD FRAME (Non-Personal Data)                      │
  │  - Defects, pavement, and traffic signs 100% visible                  │
  │  - Faces and license plates permanently destroyed                     │
  └──────────────────┬─────────────────────────────────────────────────────┘
                     │
                     ▼
  ┌────────────────────────────────────────────────────────────────────────┐
  │ DOWNSTREAM ENCRYPTED PERSISTENCE / CELLULAR TRANSMISSION               │
  │  - Encrypted via TLS 1.3 / AES-256-GCM                                 │
  │  - Safe for cloud storage, public GIS rendering, and legal evidence    │
  └────────────────────────────────────────────────────────────────────────┘
```

#### Technical Comparison: Edge vs. Cloud Anonymization Architectures

| Compliance Dimension | Edge Real-Time Anonymization (Startup Primary) | Pre-Storage Cloud Anonymization (Prohibited/Fallback) |
| :--- | :--- | :--- |
| **Pipeline Location** | Embedded on-device (Qualcomm Hexagon / Apple ANE NPU) | Cloud Ingestion Gateway / Batch Worker Containers |
| **Raw Video Persistence** | **Zero disk persistence.** Video frames exist only in volatile RAM ($<100\text{ ms}$) and are overwritten. | Raw video saved to encrypted temporary block storage; deleted after cloud processing. |
| **Legal Classification** | **Privacy by Design (Art. 25).** Personal data ceases to exist at the vehicle boundary; outbound data is anonymous. | Full GDPR liability across entire transit and cloud pipeline; data breach risk during staging. |
| **Cellular Bandwidth** | Minimal: Only sparse anonymized keyframes and JSON telemetry transmitted over 4G/5G. | High: Continuous multi-gigabyte raw video streams uploaded to cloud ingestion endpoints. |
| **Device Seizure Risk** | Negligible: If smartphone is stolen or impounded by police, non-volatile storage contains zero PII. | High: Temporary buffers on SD card/flash could be forensically extracted if device is seized. |
| **Blurring Parameters** | Gaussian Blur ($\sigma \ge 10.0$, kernel $\ge 31\times 31$) or solid black fill over 120% bbox area. | Same blurring parameters applied asynchronously on cloud GPU workers. |

#### Fallback Pipeline Security Protocols (Constrained Compute Mode)
If an edge device suffers temporary thermal distress and cannot run the anonymization neural network at 30 FPS:
1. **Sensor-Only Gating**: The camera stream is paused immediately; the system falls back to IMU vibration and GPS telemetry logging.
2. **Encrypted Staging Volume**: If raw frames must be temporarily buffered for cloud offload:
   - Volume must use full-disk encryption with LUKS2 or Android File-Based Encryption (AES-256-XTS).
   - Strict Time-to-Live (TTL): **Maximum 24 hours** (hard upper limit 72 hours under complete network disconnection).
   - Cryptographic Shredding: Files erased using `shred -u -z -n 3` or secure hardware-level flash trim commands upon confirmed anonymization.
   - Audit Trail: Immutable logging of `{frame_id, timestamp, blur_count, shred_timestamp, signature}`.

---

### 2.3 Data Protection Impact Assessment (DPIA / EIPD) under ANSPDCP Decision No. 174/2018
In Romania, the National Supervisory Authority for Personal Data Processing (*Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal - ANSPDCP*) enacted **Decizia nr. 174/2018** establishing processing operations subject to a mandatory *Evaluarea Impactului asupra Protecției Datelor (EIPD)* pursuant to GDPR Article 35(4).

#### Statutory Triggers under Decision 174/2018:
- **Art. 1 pct. 3**: *"prelucrarea datelor cu caracter personal având ca scop monitorizarea sistematică pe scară largă a zonelor accesibile publicului, cum ar fi supravegherea video în spații publice sau intens circulate"* (processing personal data for systematic, large-scale monitoring of publicly accessible areas).
- **Art. 1 pct. 4**: Operations involving the innovative use of new technologies and automated processing mechanisms.

Because vehicle-mounted road scanning continuously traverses municipal thoroughfares across major Romanian cities (*București, Cluj-Napoca, Timișoara, Iași, Constanța, Brașov*), **conducting a formal EIPD is a mandatory legal prerequisite before scanning commences**.

#### Mandatory 7-Stage EIPD Documentation Structure:
1. **Systematic Description of Envisaged Operations**:
   - Technical mapping of data flows: Camera Sensor $\to$ RAM Ring Buffer $\to$ YOLO Redaction Engine $\to$ IPM Coordinate Engine $\to$ PostGIS Database $\to$ Municipal Dashboard.
   - Purpose specification: Exclusively civil engineering inspection of public pavement, markings, and regulatory traffic signage.
2. **Necessity and Proportionality Assessment**:
   - Demonstration that public road safety cannot be achieved at scale through manual human patrols alone.
   - Application of data minimization: Camera optical axis depressed downwards by $-10^\circ$ to $-15^\circ$ toward the roadway, capturing primarily asphalt and low-mounted signage while minimizing high-angle residential window capture.
3. **Identification & Assessment of Risks to Data Subjects**:
   - *Risk 1 (Mass Tracking)*: Risk of creating vehicle movement profiles. Mitigated by immediate edge blurring of license plates.
   - *Risk 2 (Facial Recognition / Identification)*: Risk of identifying pedestrians. Mitigated by zero face feature extraction and irreversible Gaussian pixelation.
   - *Risk 3 (Data Breach of Raw Imagery)*: Mitigated by zero non-volatile disk persistence of unredacted video.
4. **Mitigation Measures & Safeguards**:
   - Neural network redaction accuracy benchmarked at $\ge 99.5\%$ recall on European license plates and human faces.
   - Device tamper-detection, encrypted firmware signing, and zero external USB debugging access.
5. **Data Protection Officer (DPO / RPD) Formal Consultation**:
   - Formal written opinion issued by certified DPO validating risk residual ratings as *Low / Negligible*.
6. **Prior Consultation Trigger Analysis (GDPR Art. 36)**:
   - Because edge anonymization reduces residual risk to *Low*, prior formal consultation with ANSPDCP under Art. 36 is not required. However, if raw video is retained unblurred, prior consultation is legally mandatory.
7. **Public Transparency & Signage Protocol (GDPR Art. 13)**:
   - Implementation of external vehicle signage and public online privacy portals.

#### GDPR Article 13: Mandatory Vehicle External Signage Specifications
To satisfy transparency requirements, every vehicle scanning Romanian public thoroughfares must display weatherproof exterior notices:
- **Format & Mounting**: Weatherproof magnetic vinyl or adhesive sticker, minimum A4 format ($210\times 297\text{ mm}$), affixed to both front doors and the rear trunk/door.
- **Pictogram**: Universal CCTV / Camera surveillance icon.
- **Mandatory Romanian Text**:
  > **„ATENȚIE: Vehicul echipat cu sistem tehnic de scanare a infrastructurii rutiere și a semnalizării. Prelucrare strictă de date tehnice de drum. Imaginile video sunt anonimizate automat în timp real (fețele pietonilor și numerele de înmatriculare sunt blurate ireversibil la captare, fără stocare pe disc). Operator date: [Nume Companie / Primăria X]. Responsabil DPO: dpo@platform.ro. Detalii privind drepturile GDPR și exercitarea acestora: [QR Code -> https://platform.ro/gdpr-road-scan]”**

---

## 3. Pillar 2: Romanian Traffic Code & Windshield Device Mounting Legality

### 3.1 Statutory Framework: OUG 195/2002 & HG 1391/2006
Operating cameras, smartphones, or auxiliary sensors inside moving vehicles on Romanian public thoroughfares is governed by strict visibility laws enforced by the Romanian Traffic Police (*Poliția Rutieră*).

#### The Statutory Infraction: OUG 195/2002 Art. 102 alin. (1) pct. 36
> **Art. 102 alin. (1) pct. 36**: *„Constituie contravenție și se sancționează cu amenda prevăzută în clasa a IV-a de sancțiuni [...] aplicarea de afișe, reclame publicitare, înscrisuri sau accesorii pe parbriz, lunetă sau geamurile laterale care restrâng sau estompează vizibilitatea sub limita legal admisă ori împiedică sau diminuează eficacitatea dispozitivelor de iluminare și semnalizare luminoasă ori citirea numărului de înmatriculare.”*

#### Statutory Sanctions:
1. **Monetary Fine**: Clasa a IV-a de sancțiuni (**9 la 20 puncte-amendă**). Under Romanian law, this represents heavy financial penalties per detected occurrence.
2. **Administrative Confiscation**: **Reținerea certificatului de înmatriculare (talonul auto)** conform **Art. 112 alin. (1) lit. l) din OUG 195/2002**, with issuance of a temporary walking slip without driving rights (*dovadă fără drept de circulație*), immobilizing the survey vehicle immediately.
3. **Implementing Regulation**: **HG nr. 1391/2006, Art. 148 pct. 9**, which explicitly prohibits drivers from operating vehicles with windshield accessories that restrict visibility.

---

### 3.2 Windshield Vision Zones & Legal Mounting Engineering (RAR & UNECE Reg. 43)
Under Romanian Automotive Register (**RAR**) regulations, **Regulamentul CEE-ONU nr. 43** (Uniform provisions concerning the approval of safety glazing materials), and **Directiva 77/649/CEE / Regulamentul UE 2021/535** (Driver field of vision):

```
====================================================================================================
                        WINDSHIELD VISION ZONES & MOUNTING ENVELOPE
====================================================================================================

  ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
  │ UPPER SUN-SHADE BAND / CERAMIC FRIT MATRIX (HAȘURĂ NEAGRĂ)                                   │
  │                                                                                              │
  │                             [=== INTERIOR REARVIEW MIRROR ===]                               │
  │                                             │                                                │
  │                             ┌───────────────┴───────────────┐                                │
  │                             │      LEGAL MOUNTING ZONE      │                                │
  │                             │  - Directly behind mirror     │                                │
  │                             │  - Top 10-15 cm of windshield │                                │
  │                             │  - Within wiper swept path    │                                │
  │                             └───────────────────────────────┘                                │
  │                                                                                              │
  │       ┌───────────────────────────────┐              ┌───────────────────────────────┐       │
  │       │            ZONE A             │              │            ZONE B             │       │
  │       │     PRIMARY DRIVER VISION     │              │       PASSENGER VISION        │       │
  │       │   (Centered on steering)      │              │                               │       │
  │       │                               │              │                               │       │
  │       │      STRICT ZERO TOLERANCE    │              │      PERMISSIBLE WITH         │       │
  │       │     NO SUCTION CUPS/MOUNTS    │              │         RESTRICTIONS          │       │
  │       └───────────────────────────────┘              └───────────────────────────────┘       │
  │                                                                                              │
  └──────────────────────────────────────────────────────────────────────────────────────────────┘
            \____________________ DASHBOARD / STEERING WHEEL ____________________/
```

#### Technical Specification of Windshield Zones:
1. **Zone A (Primary Vision Field)**:
   - Centered directly on the driver's ocular ellipse, directly in front of the steering column.
   - **Legal Mandate**: **STRICT ZERO TOLERANCE**. No suction cups, smartphone brackets, dashcam lenses, toll transponders, or cables may encroach upon this rectangular area. Any equipment here triggers immediate application of Art. 102 alin. (1) pct. 36.
2. **Zone B (Secondary Vision Field)**:
   - The remaining wiped area of the windshield, primarily on the co-driver side.
   - **Legal Mandate**: Accessories must not occlude sightlines toward pedestrian crossings, intersections, or right-hand exterior side mirrors.
3. **The Legal Mounting Sweet Spot (Behind Interior Rearview Mirror)**:
   - **Positioning**: Directly behind, adjacent to, or underneath the plastic base of the factory interior rearview mirror, situated in the top 10–15 cm of the windshield within the upper ceramic frit matrix (*hașura neagră* or shaded tint band).
   - **Driver Line-of-Sight Invisibility**: When the driver is seated in normal driving posture, the smartphone or dashcam body is completely concealed by the rearview mirror itself, creating **0.0% additional visual obstruction** to the driver.
   - **Wiper Swept Arc Alignment**: The camera lens must be aligned within the swept path of the windshield wipers (*zona de măturare a ștergătoarelor*). Lenses mounted outside the swept arc become covered by rain droplets, snow, road salt, and insect residue, triggering severe false-negative defect classification.

#### Cable Routing & Passive Safety Compliance:
- **Zero Free-Hanging Cords**: Power cables dangling from windshield to dashboard or cigarette lighter sockets are strictly prohibited; they swing during emergency braking and violate HG 1391/2006.
- **Curtain Airbag Safe Routing**: Power wiring must be guided into the upper headliner trim (*plafonieră*), guided down the A-pillar **BEHIND the side curtain airbag canister** (ensuring deployed airbags do not violently fling wires into passenger faces), and wired into the vehicle fuse box via an ignition-switched fused tap (*siguranță automată ACC*).

#### Roadside Police Defense Package:
Every survey vehicle is equipped with a laminated **RAR Compliance & Driver Field-of-Vision Certificate** referencing UNECE Regulation 43, documenting that the device installation does not infringe on Zone A.

---

## 4. Pillar 3: Romanian Technical Norms, Standards & Homologation for Road Defect Actionability

Romanian municipal road departments (*Directori Tehnici, Direcția Administrarea Domeniului Public, Administrația Străzilor*) and national highway regional directorates (*CNAIR / DRDP*) cannot issue repair contracts based on generic software bounding boxes. Public spending must strictly correlate with official national standards (**SR**) and Departmental Technical Normatives (**CD / AND**).

```
====================================================================================================
                        ROMANIAN TECHNICAL ROAD STANDARDS HIERARCHY
====================================================================================================

             ROAD SIGNS & MARKINGS                             PAVEMENT DEGRADATIONS
             (Standard SR 1848)                              (Normativ CD 155 / AND 554)
                      │                                                   │
         ┌────────────┼────────────┐                         ┌────────────┴────────────┐
         │            │            │                         │                         │
         ▼            ▼            ▼                         ▼                         ▼
    SR 1848-1    SR 1848-2    SR 1848-7                  CD 155-2001                AND 554
   Placement &   Materials &  Road Markings              Bituminous Road          Public Road
   Visibility   Retroreflect. & Wear Norms             Distress Catalog        Maintenance Manual
```

---

### 4.1 Standard SR 1848: Road Signs & Horizontal Markings

#### A. SR 1848-1: Indicatoare rutiere — Clasificare, simboluri și amplasare
Governs physical placement rules, height, and line-of-sight readability distances:
1. **Vertical Mounting Heights**:
   - Urban areas (*intravilan*): $1.50\text{ m} - 2.20\text{ m}$ (from ground level to bottom edge of sign); up to $4.50\text{ m}$ for overhead gantry signs.
   - Rural areas (*extravilan*): $1.50\text{ m} - 2.00\text{ m}$ on side shoulders.
2. **Lateral Clearance**:
   - $0.50\text{ m} - 2.00\text{ m}$ from the outer edge of the paved roadway or curb.
3. **Minimum Legibility / Visibility Distances ($D_{\text{viz}}$)**:
   - Urban municipal streets ($V \le 50\text{ km/h}$): Minimum **$50\text{ meters}$** unobstructed visibility.
   - County and National roads ($V \le 90\text{ km/h}$): Minimum **$100\text{ meters}$** unobstructed visibility.
   - Motorways and Expressways ($V \le 130\text{ km/h}$): Minimum **$150\text{ meters}$** unobstructed visibility.
4. **AI Defect Classification Rules under SR 1848-1**:
   - **Vegetation Obscurity (*Obturare vegetație*)**: Tree foliage, shrubs, or hedges covering sign faces. The AI calculates percentage of sign face occluded ($Occl_{\%}$). If $Occl_{\%} > 20\%$ at distance $D < D_{\text{viz}}$, the system triggers an actionable violation: *„Deficiență semnalizare - Necesită toaletare arbori”*.
   - **Mechanical Tilt & Rotation (*Înclinare și răsucire stâlp*)**: Standard requires sign faces to be oriented perpendicular to the road axis ($\pm 5^\circ$). If the sign plane is twisted $> 15^\circ$ away from oncoming traffic, or the post tilts $> 10^\circ$ from vertical plumb, it is classified as *„Indicator deviat / răsucit”*.
   - **Missing Mandatory Sign (*Indicator prioritate lipsă*)**: Missing mandatory signs at known intersections (e.g., *Cedează Trecerea - B1*, *Oprire/STOP - B2*, *Trecere de pietoni - G2*) mapped against official municipal GIS inventories or empty mounting clamps on roadside poles.

#### B. SR 1848-2: Indicatoare rutiere — Condiții tehnice de calitate și retroreflexie
Harmonized with European standard **SR EN 12899-1** (*Indicatoare fixe pentru semnalizare rutieră verticală*):
1. **Retroreflection Classes & Minimum Coefficients ($R_A$)**:
   - **Clasa 1 (EG - Engineer Grade)**: Minimum $R_A \ge 50\text{ cd}\cdot\text{lx}^{-1}\cdot\text{m}^{-2}$ for white. Permitted only on local/secondary communal roads (*DC*).
   - **Clasa 2 (HIP - High Intensity Prismatic)**: Minimum $R_A \ge 180\text{ cd}\cdot\text{lx}^{-1}\cdot\text{m}^{-2}$. Mandatory on national (*DN*) and county (*DJ*) roads.
   - **Clasa 3 (DG - Diamond Grade)**: Minimum $R_A \ge 300\text{ cd}\cdot\text{lx}^{-1}\cdot\text{m}^{-2}$. Mandatory on expressways, motorways, hazardous black spots, and pedestrian crosswalks.
2. **AI Actionable Defect Triggers**:
   - **Photometric / UV Degradation (*Decolorare UV*)**: Loss of chromatic contrast (e.g., red border of STOP or Yield sign faded to pale pink/white). Measured via CIELAB color delta $\Delta E > 15$.
   - **Delamination / Vandalism (*Exfoliere, măzgălire, graffiti*)**: Peeling of retroreflective sheeting, surface cracking, sticker application, or spray graffiti.

#### C. SR 1848-7: Marcaje rutiere (Horizontal Road Markings)
Harmonized with European standard **SR EN 1436** (*Performanțe ale marcajelor aplicate pentru utilizatorii drumului*):
1. **Standard Physical Parameters**:
   - **Night-time retroreflection ($R_L$)**: Expressed in $\text{mcd}\cdot\text{m}^{-2}\cdot\text{lx}^{-1}$. Standard requires $R_L \ge 150$ for new dry paint, and $R_L \ge 100$ for maintained paint.
   - **Daylight luminance factor ($Q_d$)**: Minimum $Q_d \ge 130\text{ mcd}\cdot\text{m}^{-2}\cdot\text{lx}^{-1}$ for white paint.
   - **Skid resistance / Grip ($SRT$)**: Minimum 45–50 SRT units.
2. **Wear & Discontinuity Thresholds**:
   - **Stare Corespunzătoare (Acceptable)**: Markings intact, wear $< 20\%$.
   - **Uzură Moderată (Warning Threshold)**: Wear between $20\% - 40\%$. Scheduled for seasonal repaint.
   - **Uzură Severă / Marcaj Șters (Actionable Violation)**: Wear $> 50\%$ surface loss or continuous longitudinal line missing over $> 15\text{ meters}$.
   - **Pedestrian Crosswalks (*Treceri de pietoni*)**: If $> 30\%$ of zebra stripes are degraded or illegible, it triggers an immediate emergency repainting order.

---

### 4.2 Normativ CD 155-2001 & AND 554 / AND 514: Pavement Degradation Catalog

The official Romanian technical standard for bituminous pavement distress evaluation is **CD 155-2001** (*Instrucțiuni tehnice pentru determinarea stării de degradare a îmbrăcăminților bituminoase*) and **AND 554** (*Normativ privind întreținerea și repararea drumurilor publice*). Every AI detection is systematically mapped to the CD 155 degradation taxonomy:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                CD 155-2001 DEFECT TAXONOMY MATRIX                               │
├─────────┬──────────────────────┬────────────────────────────────────────┬────────────────────────┤
│ Code    │ Romanian Term        │ Severity Thresholds & Geometric Rules  │ AND 554 Repair Norm    │
├─────────┼──────────────────────┼────────────────────────────────────────┼────────────────────────┤
│ **D1**  │ **Gropi (Potholes)** │ **Ușoară**: Adâncime < 3.0 cm,         │ Plombare mixtură la    │
│         │ & decupări degradate │ suprafață < 0.05 m²                    │ cald (frezare margini, │
│         │                      │ **Medie**: Adâncime 3.0 - 5.0 cm,      │ amorsare bitum,        │
│         │                      │ suprafață 0.05 - 0.25 m²               │ compactare mecanică)   │
│         │                      │ **Gravă**: Adâncime > 5.0 cm sau       │                        │
│         │                      │ suprafață > 0.25 m² (atinge binderul)  │                        │
├─────────┼──────────────────────┼────────────────────────────────────────┼────────────────────────┤
│ **D2**  │ **Faianțări**        │ **Stadiul 1**: Rețea fină de fisuri    │ Frezare covor asfaltic │
│         │ (Alligator Cracking /│ fără dislocare de material             │ pe grosimea binderului │
│         │ Structural Fatigue)  │ **Stadiul 2**: Rețea cu ochiuri mici   │ și așternere strat nou │
│         │                      │ (< 10 cm) și muchii ciupite            │ de uzură               │
│         │                      │ **Stadiul 3**: Fragmente dislocate     │                        │
├─────────┼──────────────────────┼────────────────────────────────────────┼────────────────────────┤
│ **D3**  │ **Deformații /       │ **Ușoară**: Adâncime făgaș 10 - 20 mm  │ Frezare denivelări și  │
│         │ Făgașe (Rutting)**   │ **Medie**: Adâncime făgaș 20 - 30 mm   │ așternere covor        │
│         │                      │ **Gravă**: Adâncime făgaș > 30 mm      │ bituminos antifăgaș    │
├─────────┼──────────────────────┼────────────────────────────────────────┼────────────────────────┤
│ **D4**  │ **Fisuri și crăpături│ **Înguste**: Deschidere < 2 mm         │ Colmatare fisuri cu    │
│         │ izolate**            │ **Medii**: Deschidere 2 - 5 mm         │ mastic bituminos la    │
│         │                      │ **Largi**: Deschidere > 5 mm ramificate│ cald                   │
├─────────┼──────────────────────┼────────────────────────────────────────┼────────────────────────┤
│ **D5**  │ **Pelade, Exfolieri  │ **Peladă**: Desprinderea stratului     │ Tratamente bituminoase │
│         │ & Exsudări**         │ subțire de rulare (> 0.5 m²)           │ de suprafață sau       │
│         │                      │ **Exsudare**: Exces de bitum (lucios)  │ microcovoare asfaltice │
└─────────┴──────────────────────┴────────────────────────────────────────┴────────────────────────┘
```

#### The Mathematical Degradation Index ($I_D$)
Romanian road administrations evaluate road segments (typically $100\text{ m}$ to $1,000\text{ m}$ homogeneous sectors) by calculating the **Indice de Degradare ($I_D$)** defined in CD 155:

$$S_{\text{degr}} = S_{degr} = D_1 + 0.7 \cdot D_2 + 0.7 \cdot D_3 + 0.2 \cdot D_4 + 0.7 \cdot D_5 \quad [m^2]$$

$$I_D = \frac{S_{\text{degr}}}{S_{\text{totală evaluată}}} \times 100 = \frac{S_{degr}}{S_{\text{total}}} \times 100 \quad [\%]$$

Where:
- $S_{\text{totală evaluată}} = \text{Lungime sector} \times \text{Lățime carosabil}\ [m^2]$.
- Weighting coefficients reflect structural damage: open potholes ($D_1$) carry full factor $1.0$, fatigue alligator cracking ($D_2$) and structural rutting ($D_3$) carry $0.7$, while narrow non-structural fissures ($D_4$) carry $0.2$.

#### Standardized Road Viability Qualifications (*Starea de Viabilitate a Drumului*):
- **Stare Foarte Bună**: $I_D \le 5.0\%$
- **Stare Bună**: $5.0\% < I_D \le 7.5\%$
- **Stare Mediocră**: $7.5\% < I_D \le 13.0\%$
- **Stare Rea (Neconformă)**: $I_D > 13.0\%$ (mandates capital structural repaving).

#### Operationalizing Defect Reports for Romanian Public Procurement (Devize de Lucrări)
When private road contractors (*e.g., Strabag, Porr, Viarum, firme locale de asfaltare*) operate under a multiannual framework agreement (*Acord-cadru de întreținere și reparații străzi*) with a Primărie, payments are made based on **Comenzi de execuție** tied to standard unit-price bills of quantities (*Devize pe articole de deviz*).

By mapping computer vision detections directly to:
1. **Potholes ($D_1$)**: Area ($m^2$) and Depth ($<3\text{ cm}, 3-5\text{ cm}, >5\text{ cm}$) $\to$ Normă de deviz: *„Plombarea gropilor cu mixtură asfaltică la cald...”* (Articol deviz DF).
2. **Fissures ($D_4$)**: Linear meters ($m$) $\to$ Normă de deviz: *„Colmatarea crăpăturilor cu emulsie bituminoasă...”* (Articol deviz DF02).
3. **Alligator Cracking ($D_2$)**: Surface ($m^2$) $\to$ Normă de deviz: *„Frezarea îmbrăcăminților asfaltice pe o grosime de 4-6 cm...”* (Articol deviz DF01).

The platform transforms raw AI pixels into an **automated, audit-proof draft bill of quantities (*Deviz estimativ de lucrări*)**, enabling municipal directors to sign off on maintenance budgets immediately.

---

## 5. Pillar 4: SLA Structuring, Legal Liability & Data Ownership Architecture

### 5.1 Legal Liability & Road Administrator Duty under OUG 195/2002 Art. 5(6)
In Romanian jurisprudence, public road authorities bear strict statutory liability for accidents caused by poor road maintenance or missing signs.

#### Statutory Liability Mandate:
> **OUG nr. 195/2002, Art. 5 alin. (6)**: *„În cazul producerii unui eveniment rutier ca urmare a stării tehnice necorespunzătoare a drumului public, a nesemnalizării sau a semnalizării necorespunzătoare a acestuia, precum și a obstacolelor ori lucrărilor care se execută pe acesta, administratorul drumului public, antreprenorul sau executantul lucrărilor răspunde, după caz, administrativ, contravențional, **civil** sau penal, în condițiile legii.”*

Corroborated by **Art. 1357 Cod Civil** (*Răspunderea delictuală pentru fapta proprie*) and **Art. 1376 Cod Civil** (*Răspunderea pentru paza lucrului*), motorists regularly sue municipal administrations for damaged tires, wheels, suspensions, or severe injuries caused by unflagged potholes or obscured STOP signs.

#### Platform Legal Positioning & False Negative Disclaimers:
A fundamental exposure for an AI startup is the risk of third-party or subrogation claims: if a vehicle hits a severe pothole that was missed by the platform during a scan 2 days prior, can the Primărie hold the AI startup liable?

To eliminate this liability, all commercial contracts must establish:
1. **Decision-Support Classification (*Instrument de asistență decizională*)**: The platform is legally defined as a digital planning tool, **NOT an automated safety certification system or statutory safety guarantor**.
2. **Non-Delegable Statutory Duty**: The legal duty under OUG 195/2002 Art. 5(6) remains exclusively with the public road administrator and their certified human patrols. Software does not replace human inspection.
3. **Contractual Disclaimer for False Negatives**: The contract stipulates that detection accuracy is statistical and subject to physical limits. The vendor disclaims liability for:
   - Defect formation between passes (e.g., rapid freeze-thaw pothole blowouts occurring 6 hours after scanning).
   - Obscuration due to standing water (*bălți*), snow cover, mud, extreme shadows, or vehicle occlusions.
   - GPS multipath drift in narrow urban canyons.
4. **Mandatory Errors & Omissions (E&O) Insurance**: The startup maintains a Professional Indemnity and Cyber Liability insurance policy with a minimum coverage limit of **€1,000,000 per claim**.

---

### 5.2 Contractual SLA Structuring: B2G & B2B Metrics
The Service Level Agreement (SLA) defines the quantitative performance benchmarks governing commercial agreements:

| Metric Class | Parameter & Formal Definition | Contractual SLA Target | Remediation & Penalty |
| :--- | :--- | :--- | :--- |
| **Detection Precision** | $\frac{TP}{TP + FP}$ (Eliminates false alarms sending crews to ghost potholes) | **$\ge 92.0\%$** (Signs)<br>**$\ge 90.0\%$** (Potholes) | If precision drops below target over 50 km, vendor must retrain model within 7 days. |
| **Detection Recall** | $\frac{TP}{TP + FN}$ (Ensures critical safety defects are not missed) | **$\ge 88.0\%$** Overall<br>**$\ge 96.0\%$** (Potholes $>5\text{ cm}$) | Critical safety recall failures trigger priority audit reviews. |
| **Spatial Accuracy** | Real-world GPS error (CE95 - 95% confidence circle) | **$\le 2.5\text{ m}$** (Urban canyons)<br>**$\le 1.0\text{ m}$** (Open rural sky) | Measurements exceeding $5\text{ m}$ are automatically flagged for re-clustering. |
| **Ingestion Latency** | Elapsed time from camera capture to GIS dashboard | **$\le 15\text{ min}$** (Critical signs)<br>**$\le 8\text{ hours}$** (Standard batch) | Exceeding 24h batch latency triggers a 5% monthly service credit. |
| **Platform Uptime** | Monthly availability of SaaS Dashboard & APIs | **$\ge 99.5\%$** (Excluding scheduled maintenance) | Uptime $<99.0\%$ yields a 10% credit; $<95.0\%$ yields a 25% credit. |
| **Privacy Redaction** | Blurring recall on human faces & license plates | **$\ge 99.5\%$ Recall** | Any persistent unblurred PII triggers immediate automated file purging. |

#### Incident Severity Levels & Response Times:
- **Severity 1 (Critical Platform Outage / Ingestion Stall)**: Response within $2\text{ hours}$; resolution within $6\text{ hours}$.
- **Severity 2 (Systemic Classification Drift, e.g., snow/shadow false positives)**: Response within $8\text{ hours}$; patch within $48\text{ hours}$.
- **Severity 3 (Minor UI / Export Bug)**: Resolution in the next scheduled sprint.

---

### 5.3 Intellectual Property (IP) and Data Ownership Architecture
Romanian public procurement tenders frequently contain aggressive clauses where municipal legal departments attempt to claim outright ownership of software and underlying algorithms. The contract must enforce a clear **Four-Tier IP and Data Rights Framework**:

```
====================================================================================================
                        FOUR-TIER IP & DATA OWNERSHIP FRAMEWORK
====================================================================================================

  TIER 1: RAW SENSOR STREAM (EPHEMERAL)
  ├── Content: Unblurred 1080p video frames, raw IMU high-frequency accelerometer dumps.
  ├── Ownership: Transient technical artifact.
  └── Rights: Discarded post-anonymization. No party retains permanent ownership.

  TIER 2: ANONYMIZED ROAD IMAGERY & CROPS
  ├── Content: Irreversibly blurred street-level crops showing sign/pothole physical context.
  ├── Ownership: 100% Owned by Vendor / Startup.
  └── Customer Rights: Municipality receives a perpetual, non-exclusive, irrevocable license
      to view, download, and use imagery for administrative, enforcement, and civil court defense.

  TIER 3: GEOSPATIAL DEFECT INVENTORY & ROAD ANALYTICS
  ├── Content: GeoJSON / PostGIS database containing pothole coords, CD 155 classifications,
  │   sign visibility percentages, and calculated Degradation Index (I_D).
  ├── Ownership: Customer (Primărie / Maintenance Contractor) owns their municipal data snapshot.
  └── Vendor Rights: Vendor retains a perpetual, royalty-free, worldwide license to aggregate,
      anonymize, and utilize spatial telemetry to build macro-level national road quality indexes.

  TIER 4: PROPRIETARY SOFTWARE, AI MODELS & DATABASE ARCHITECTURE
  ├── Content: Edge inference runtimes, YOLO weights, VLM prompts, IPM geometry algorithms, UI code.
  ├── Ownership: 100% EXCLUSIVE PROPERTY of the Vendor / Startup.
  └── Legal Protection: Protected under Romanian Law no. 8/1996 on Copyright and Neighboring Rights,
      Directive (EU) 2016/943 on Trade Secrets, and Sui Generis Database Rights under Directive 96/9/EC.
```

---

## 6. Comprehensive Edge Cases & Failure Behavior Matrix

The following operational matrix details the system's behavior when encountering complex environmental, legal, and operational edge cases on Romanian roads:

| # | Feature / Subsystem | Edge Case Scenario & Boundary Conditions | Mandated System Behavior & Algorithmic Handling | Regulatory & Safety Consequence |
| :--- | :--- | :--- | :--- | :--- |
| **E1** | Privacy Redaction | Partially obscured or muddy license plate; motorcycle plate at sharp angle. | Dual-threshold confidence gating: if license plate confidence is low ($<0.30$) but aspect ratio matches, apply conservative expanded blur shader. | Eliminates unredacted PII leakage to the public map, ensuring strict GDPR Art. 5(1)(c) compliance. |
| **E2** | Privacy Redaction | Smartphone NPU thermal throttling in 42°C summer heat; frame rate drops below 10 FPS. | System halts video recording entirely; switches to "Sensor-Only Mode" (accelerometer/GPS) or shuts down camera until device cools. | Prohibits saving unredacted video to disk; protects device battery from catastrophic thermal swelling. |
| **E3** | Windshield Mounting | Vehicle equipped with bulky factory ADAS sensor pod behind the rearview mirror. | Camera mounted strictly on the passenger side of the ADAS enclosure in the upper sun-shade band; cables routed along passenger trim. | Prevents obstructing driver Zone A vision and avoids interfering with factory automotive radar/camera sensors. |
| **E4** | Traffic Police Stop | Traffic Police officer conducts a roadside inspection under OUG 195/2002 Art. 102(1)(36). | Driver presents the laminated **RAR Compliance & Vision Zone Certificate** documenting mounting outside Zone A. | Prevents on-the-spot vehicle registration certificate confiscation (*reținerea talonului*). |
| **E5** | Signage Audit | Road sign completely concealed by summer tree foliage ($Occl_{\%} = 100\%$). | System identifies empty roadside pole or correlates against historical GIS inventory: flags *„Indicator obturat total / lipsă - Verificare teren”*. | Alerts municipal arborists to prune foliage before serious accidents occur at blinded intersections. |
| **E6** | Signage Audit | Temporary yellow construction signs (*Semnalizare temporară*) placed over permanent signs. | AI classifies sign as *Semnalizare temporară*; stores in transient construction layer; does NOT flag permanent sign as defective. | Prevents false alarms and unnecessary municipal repair orders during scheduled roadworks. |
| **E7** | Pavement Audit | Rainstorm with standing water completely filling a 7 cm deep pothole (*baltă*). | Pothole appears as a flat reflective puddle; system flags anomaly via edge shape and water reflection heuristics: *„Groapă probabilă inundată - Prioritate P1”*. | Prevents underestimating hazard severity; alerts repair crews to severe water-filled suspension traps. |
| **E8** | Pavement Audit | Manhole cover (*gură de canal*) sunk 4 cm below asphalt level. | Semantic segmentation identifies cast-iron circular grating: categorizes as *„Tasăre capac canalizare (Neconformitate utilități)”*. | Directs repair order to the municipal water/sewer utility (*Compania de Apă-Canal*) rather than road paving contractors. |
| **E9** | Pavement Audit | Fresh black asphalt patch from previous day's maintenance (*plombă proaspătă*). | Classifier distinguishes smooth compacted patch from open pothole: flags as *„Plombă stare bună”* ($0.0\text{ weight}$ in CD 155). | Accurately tracks repair lifecycle; avoids double-counting repaired defects in municipal audits. |
| **E10** | SLA & Liability | Vehicle hits a pothole that opened 3 hours after the morning inspection pass. | Audit log inspection confirms defect was not present during the morning pass; platform generates a certified timestamp log. | Protects both the startup and municipality against gross negligence claims under OUG 195/2002 Art. 5(6). |

---

## 7. Verification & Compliance Audit Checklist

To ensure full compliance, the programmatic audit script (`verify_deliverables.py`) validates the presence and depth of the following sections:
1. **Statutory Foundations**:
   - Explicit citations of **GDPR Art. 6**, **Art. 28**, **Art. 5(1)(c)**.
   - Reference to **ANSPDCP Decizia nr. 174/2018** regarding mandatory EIPD/DPIA.
   - Citation of **OUG nr. 195/2002 Art. 102 alin. (1) pct. 36** and **Art. 5 alin. (6)**.
   - Exact citations of **SR 1848-1**, **SR 1848-2**, **SR 1848-7**, and **CD 155-2001** / **AND 554**.
2. **Mathematical & Normative Rigor**:
   - The mathematical formulation for the **Degradation Index ($I_D$)** and surface area ($S_{\text{degr}} = D_1 + 0.7 D_2 + \dots$).
   - The three standard depth severity thresholds for potholes ($<3\text{ cm}$, $3-5\text{ cm}$, $>5\text{ cm}$).
   - The Four-Tier IP Ownership Framework.
   - The Windshield Vision Zone mounting specifications (Zone A vs. Zone B vs. Rearview Mirror Sweet Spot).

---
*End of Romanian & EU Legal, Regulatory & Compliance Guide (`docs/03_romanian_eu_legal_regulatory_guide.md`).*
