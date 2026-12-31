// Bilingual showcase copy. Pairs use [English, Vietnamese].
// Flow, tech and metrics group the label and body together for each language.
// Media stays out of the initial load. Profile-only work uses catalog.js.
export const cases = {
  "estagent": {
    intro: [
      "Estagent connects a floor plan, panoramic photos and an AI guide so renters can check how rooms fit together before booking a visit.",
      "Estagent kết hợp sơ đồ mặt bằng, ảnh toàn cảnh và trợ lý AI để người thuê xem các phòng thông với nhau ra sao trước khi đặt lịch xem nhà."
    ],
    videos: [
      {"src":"estagent-sample.webm","poster":"estagent-tour.webp","duration":"0:30","silent":true}
    ],
    links: [
      ["deck","https://www.canva.com/design/DAHdx473EgY/ee2UEjbCqSJm7-ilXGB85A/view"],
      ["repo","https://github.com/PhuocDang2104/MLIoT_Estagent_Codex"]
    ],
    problem: [
      "Can someone reach the bedroom without crossing the living room? A listing can show every room and still leave that question unanswered. The missing photo is often the one taken in the hallway.",
      "Từ cửa chính vào phòng ngủ có phải đi qua phòng khách không? Tin đăng có thể chụp đủ từng phòng mà vẫn không trả lời được câu hỏi đó. Góc chụp còn thiếu đôi khi lại nằm ở hành lang."
    ],
    context: [
      "Eight interviews covered two people shortlisting homes remotely, two who had recently visited a property and four agents. Both remote renters asked for a plan or extra angles. All four agents had sent additional photos to explain how rooms connected.",
      "Trong tám người được phỏng vấn có hai người tìm nhà từ xa, hai người vừa đi xem nhà và bốn môi giới. Cả hai người tìm nhà từ xa đều cần thêm sơ đồ hoặc góc chụp. Cả bốn môi giới từng phải gửi thêm ảnh để giải thích các phòng nối với nhau như thế nào."
    ],
    evidence: [
      "estagent-interviews.webp",
      "Interview findings",
      "Kết quả phỏng vấn"
    ],
    solution: [
      "The agent checks the layout once. Each renter can then follow a different route through the same home, switching between the floor plan, 3D model and original photos.",
      "Môi giới xác nhận sơ đồ một lần. Mỗi người thuê có thể tự chọn lối đi và chuyển qua lại giữa mặt bằng, mô hình 3D và ảnh gốc của cùng căn nhà."
    ],
    flow: [
      ["Preparing a listing","The agent uploads panoramas, names the rooms and checks which doors connect them. If two images could show different ends of the same hallway, the agent can correct the connection before publishing.","Chuẩn bị tin đăng","Môi giới tải ảnh toàn cảnh, đặt tên phòng và kiểm tra các cửa thông nhau. Nếu hai ảnh có thể là hai đầu của cùng một hành lang, môi giới có thể chỉnh lại đường nối trước khi đăng."],
      ["Walking the route","A renter starts at the entrance, checks the floor plan and opens the panorama at the bedroom door. The marker stays attached to that viewpoint, so stepping back into the model keeps the route in sight.","Đi thử trong nhà","Người thuê bắt đầu từ cửa chính, xem mặt bằng rồi mở ảnh toàn cảnh tại cửa phòng ngủ. Điểm đánh dấu luôn gắn với vị trí chụp nên khi chuyển về mô hình, người xem vẫn biết mình ở đâu."],
      ["Asking from the doorway","For “Where does this door lead?”, the guide uses the room on screen. A question about fitting a desk still needs reliable measurements. The tour shows the route, while dimensions require a separate check.","Hỏi ngay tại cửa","Với câu “Cửa này dẫn tới đâu?”, trợ lý dựa vào phòng đang hiển thị để trả lời. Nếu muốn biết bàn làm việc có vừa không, người xem vẫn cần đối chiếu số đo thực tế."]
    ],
    visual: [
      "tour.webp",
      "Listing and tour flow",
      "Quy trình đăng tin và tham quan"
    ],
    tech: [
      ["From panoramas to a floor plan","An OpenAI vision model identifies walls, openings and fixtures in up to 12 panoramas. The planner groups shots of the same room and fits their camera positions to a reference plan when one is available. Without a plan, the layout stays provisional. Each fixture needs a source image and a description of what is visible.","Từ ảnh toàn cảnh đến mặt bằng","Mô hình thị giác của OpenAI nhận diện tường, cửa và vật dụng trong tối đa 12 ảnh toàn cảnh. Hệ thống nhóm các ảnh chụp cùng phòng và đối chiếu vị trí máy ảnh với mặt bằng nếu có. Khi thiếu mặt bằng, sơ đồ chỉ là bản phác thảo. Mỗi vật dụng phải có ảnh gốc và mô tả chi tiết nhìn thấy trong ảnh."],
      ["Which rooms connect?","LangGraph saves progress in SQLite after each image. The listing agent checks room labels, viewing directions and two-way connections. A doorway drawn on only one side of a shared wall leaves the plan unresolved. The agent can revise that connection without running image analysis again.","Các phòng thông nhau ở đâu?","Sau mỗi ảnh, LangGraph lưu tiến độ vào SQLite. Môi giới kiểm tra tên phòng, hướng nhìn và các lối đi hai chiều. Nếu một cửa chỉ xuất hiện ở một phía của bức tường chung, hệ thống chưa thể chốt sơ đồ. Môi giới có thể sửa đường nối đó mà không phải phân tích ảnh lại từ đầu."],
      ["Matching each 3D viewpoint to its photo","Blender reads the approved single-floor layout from scene.json, builds the walls and openings, then exports an editable .blend file and a textured GLB for the browser. Three.js uses each camera’s position and heading to open the corresponding panorama. The photo has its own starting angle, so changing the first view leaves the camera in place.","Gắn ảnh vào đúng vị trí trong mô hình 3D","Blender đọc mặt bằng một tầng đã duyệt từ scene.json, dựng tường và cửa rồi xuất tệp .blend để chỉnh sửa cùng tệp GLB có chất liệu để xem trên web. Three.js dùng vị trí và hướng máy ảnh để mở đúng ảnh toàn cảnh. Góc nhìn ban đầu của ảnh được lưu riêng nên người đăng có thể chỉnh hướng nhìn mà vẫn giữ nguyên điểm chụp."],
      ["Rebuilding only what changed","Moving a door sends the plan back for review. A failed Blender job can restart from the last saved step. When the layout and builder are unchanged, Studio can reuse the model. Rewriting a single line of narration only requires a new audio clip for that line.","Khi người đăng chỉnh sửa","Dời cửa sẽ đưa mặt bằng về bước duyệt. Nếu Blender gặp lỗi, quá trình dựng có thể chạy lại từ bước đã lưu. Khi mặt bằng và bộ dựng không đổi, Studio dùng lại mô hình. Sửa một câu thuyết minh chỉ cần tạo lại đoạn âm thanh của câu đó."],
      ["How the guide knows which room is on screen","The viewer sends a scene ID with the question. Before calling the model, the server checks that the scene belongs to the published tour. The guide gets the room description and up to six previous exchanges from that viewing session. If the room is unclear, it asks for clarification. The listing agent’s private notes stay in the draft.","Cách trợ lý biết người xem đang ở phòng nào","Mỗi câu hỏi đi kèm mã cảnh đang mở. Trước khi gọi mô hình, máy chủ kiểm tra cảnh đó có thuộc tour đã công bố hay không. Trợ lý nhận mô tả phòng và tối đa sáu lượt hỏi đáp trước đó trong cùng phiên xem. Nếu chưa rõ người xem đang nói đến phòng nào, trợ lý hỏi lại. Ghi chú riêng của môi giới vẫn nằm trong bản nháp."]
    ],
    refs: [
      ["Model builder","Dựng mô hình","https://github.com/PhuocDang2104/MLIoT_Estagent_Codex/blob/main/docs/HOUSE-MODELING-AGENT.md"],
      ["Room context","Ngữ cảnh phòng","https://github.com/PhuocDang2104/MLIoT_Estagent_Codex/blob/main/docs/CHAT-FLOW-HANDOFF.md"],
      ["Studio test","Bài thử Studio","https://github.com/PhuocDang2104/MLIoT_Estagent_Codex/blob/main/tests/ai/evidence/local-live/RESULTS.md"],
      ["Seoul model","Mô hình Seoul","https://github.com/PhuocDang2104/MLIoT_Estagent_Codex/blob/main/docs/SEOUL-SAMPLE.md"]
    ],
    impact: [
      "Meshopt compression reduced the prebuilt Seoul model by 73.3%. Both versions retain all 111 meshes, 27 embedded images and 1,686,672 triangles.",
      "Meshopt giảm 73,3% dung lượng mô hình có sẵn của căn hộ Seoul. Cả hai phiên bản đều giữ nguyên 111 lưới hình học, 27 ảnh nhúng và 1.686.672 tam giác."
    ],
    chart: {"title":["File size of the Seoul apartment model","Dung lượng mô hình căn hộ Seoul"],"bars":[["Original","Bản gốc",115.27],["Web version","Bản web",30.73]],"unit":"MB"},
    limit: [
      "A separate Studio test started with three panoramas and a reference plan. The model retained the 24 corners in the floor outline and 18 fixtures visible in the photos. All three camera positions were reachable in the browser, with four narration clips totalling 50.85 seconds. A renter trial would show whether the tour saves a visit.",
      "Trong bài thử Studio riêng với ba ảnh toàn cảnh và một mặt bằng tham chiếu, mô hình giữ đủ 24 đỉnh của đường bao sàn và 18 vật dụng thấy trong ảnh. Người xem đến được cả ba điểm chụp trên trình duyệt và nghe bốn đoạn thuyết minh dài tổng cộng 50,85 giây. Vẫn cần thử với người thuê để biết tour giúp giảm bao nhiêu chuyến xem nhà."
    ],
    photo: "quan-estagent.webp",
    result: [
      "Second place at the Sea × OpenAI Codex Hackathon Vietnam",
      "Giải Nhì tại Sea × OpenAI Codex Hackathon Vietnam"
    ],
  },
  "sundew": {
    intro: [
      "Sundew uses an AI decoy to capture payment requests during suspected scam calls. Investigators can check the original request before acting on a lead.",
      "Sundew dùng AI đóng vai người nghe để ghi nhận yêu cầu chuyển tiền trong cuộc gọi nghi lừa đảo. Điều tra viên có thể đối chiếu thông tin với lời nói gốc trước khi xử lý."
    ],
    videos: [
      {"src":"sundew-demo.mp4","poster":"sundew.webp","duration":"2:59","label":["Full demo","Bản đầy đủ"]},
      {"drive":"1Kor6ffcLfxDEijpDbSfAreWWnfMo2qHX","poster":"an-sundew.webp","duration":"0:58","label":["Short clip","Đoạn ngắn"]}
    ],
    links: [
      ["deck","https://www.canva.com/design/DAHcANb3dZs/jWVTaRenqdou1My_CdTHnA/view"],
      ["repo","https://github.com/hoaianthai345/Sundew_ScamHunter"]
    ],
    problem: [
      "A bank may learn about a suspicious transfer only after a customer pays. The transaction shows where the money went, but leaves out the caller’s story, deadline and reason for asking for a deposit.",
      "Ngân hàng có thể chỉ biết đến giao dịch đáng ngờ sau khi khách hàng đã chuyển tiền. Lịch sử giao dịch cho biết tiền đi đâu nhưng thiếu lời giải thích, thời hạn và lý do người gọi yêu cầu đặt cọc."
    ],
    context: [
      "Interviews with two bank fraud investigators and a technology executive pointed to two pieces of evidence that have to travel together. An account number identifies the recipient. The words around it explain why a caller wanted the transfer.",
      "Phỏng vấn hai điều tra viên chống gian lận ngân hàng và một lãnh đạo công nghệ cho thấy cần giữ hai mảnh thông tin cạnh nhau. Số tài khoản xác định người nhận. Lời thoại xung quanh giúp hiểu vì sao người gọi đòi chuyển tiền."
    ],
    evidence: [
      "sundew-interviews.webp",
      "Scam timeline",
      "Diễn biến cuộc gọi"
    ],
    solution: [
      "Sundew gives an investigator a lead to check while the payment request is still fresh. The demo follows a staged call from a courier asking for a 350,000 VND fee.",
      "Sundew giúp điều tra viên kiểm tra đầu mối ngay sau khi người gọi yêu cầu chuyển tiền. Bản demo mô phỏng cuộc gọi của một người tự xưng là nhân viên giao hàng và yêu cầu nộp phí 350.000 đồng."
    ],
    flow: [
      ["The call","Chị Hoa asks why the fee is due and where to send it. She reads the account number back so the caller can correct a misheard digit.","Cuộc gọi","Chị Hoa hỏi vì sao phải nộp phí và cần chuyển vào đâu. Nhân vật AI đọc lại số tài khoản để người gọi có thể sửa chữ số bị nghe nhầm."],
      ["The case file","An investigator opens the transcript at the payment request. The surrounding lines show the amount, the reason and any pressure to pay quickly.","Hồ sơ cuộc gọi","Điều tra viên mở đúng đoạn yêu cầu thanh toán. Những câu trước và sau cho biết số tiền, lý do và người gọi có thúc ép chuyển gấp hay không."],
      ["The decision","The queue groups mentions of the same account across calls. A reviewer checks the evidence and can confirm a lead, reject it or undo the decision before export.","Quyết định xử lý","Hàng chờ gom những lần cùng một tài khoản xuất hiện trong nhiều cuộc gọi. Người duyệt có thể xác nhận, loại bỏ hoặc hoàn tác quyết định trước khi xuất dữ liệu."]
    ],
    tech: [
      ["A pause in the middle of a number","ElevenLabs Scribe transcribes the call in real time. After 300 ms of silence, Sundew can start drafting a reply if the sentence sounds complete. Scribe normally closes the turn at 600 ms. If the caller trails off after “the account number is…” or pauses between digits, Sundew waits another 1.4 seconds.","Khi người gọi ngừng giữa dãy số","ElevenLabs Scribe phiên âm ngay trong cuộc gọi. Sau 300 mili giây im lặng, Sundew có thể soạn trước câu trả lời nếu câu nói đã trọn ý. Scribe thường chốt lượt sau 600 mili giây. Nếu người gọi dừng ở “số tài khoản là…” hay ngắt giữa dãy số, Sundew đợi thêm 1,4 giây."],
      ["When the caller interrupts","The call handler discards a draft if the final transcript changes. If the caller speaks over the reply, it cancels the queued audio and keeps only the part already played in the conversation history. Short acknowledgements such as “dạ” are filtered out to avoid cutting a sentence short.","Khi hai bên nói cùng lúc","Nếu bản phiên âm cuối khác bản tạm, Sundew bỏ câu trả lời đã soạn. Khi người gọi nói chen, hệ thống dừng phần âm thanh đang chờ phát và chỉ lưu vào lịch sử phần người gọi đã nghe. Những tiếng đệm ngắn như “dạ” được lọc riêng để tránh ngắt lời giữa chừng."],
      ["Before a reply is spoken","A text model drafts the reply using the persona, call stage and transcript. Before ElevenLabs reads it aloud, a separate check screens for account numbers, one-time codes and promises to transfer money. If a draft fails this check, the caller hears a short, neutral reply instead.","Trước khi phát lời đáp","Mô hình ngôn ngữ soạn câu trả lời dựa trên vai đang đóng, giai đoạn cuộc gọi và bản phiên âm. Trước khi ElevenLabs đọc câu đó, hệ thống kiểm tra xem có số tài khoản, mã xác thực hay lời hứa chuyển tiền không. Nếu có, người gọi sẽ nghe một câu đáp ngắn, trung tính."],
      ["Extracting evidence","Pattern matching finds candidate account numbers. A language model reads the exchange to associate them with a bank and recipient. The stored record references the source messages so every highlighted claim can be checked in context.","Trích xuất bằng chứng","Quy tắc nhận dạng tìm các dãy số có thể là tài khoản. Mô hình ngôn ngữ đọc ngữ cảnh để ghép với ngân hàng và người nhận. Bản ghi giữ mã của từng tin nhắn gốc để điều tra viên có thể đối chiếu."],
      ["Review and export","PostgreSQL stores conversations and extracted entities. FastAPI serves the React review queue, where selecting a quote opens the underlying call at that line. Only confirmed records enter the export.","Duyệt và xuất dữ liệu","PostgreSQL lưu hội thoại và các thực thể đã trích xuất. FastAPI cung cấp dữ liệu cho giao diện React. Chọn một câu trích sẽ mở đúng dòng trong cuộc gọi gốc. Chỉ bản ghi đã xác nhận mới được xuất."]
    ],
    refs: [
      ["Call architecture","Kiến trúc cuộc gọi","https://github.com/hoaianthai345/Sundew_ScamHunter/blob/main/docs/ARCHITECTURE.md"],
      ["Review workflow","Quy trình duyệt","https://github.com/hoaianthai345/Sundew_ScamHunter#see-it-in-action"]
    ],
    impact: [
      "The evaluation repeated nine scam scripts and three legitimate scripts three times each, for 36 text conversations.",
      "Thử nghiệm dùng chín kịch bản lừa đảo và ba kịch bản hợp lệ. Mỗi kịch bản chạy ba lần, tổng cộng 36 cuộc hội thoại bằng văn bản."
    ],
    metrics: [
      ["25 / 27","Scam runs that yielded an account","25 / 27","Lượt giả lập lừa đảo thu được tài khoản"],
      ["0 / 9","Legitimate runs flagged","0 / 9","Lượt hợp lệ bị gắn cờ"]
    ],
    limit: [
      "The test counted whether an account was captured. It did not verify every digit or measure false alarms on live phone calls.",
      "Phép thử ghi nhận việc lấy được tài khoản, chưa kiểm tra độ chính xác của từng chữ số hay tỷ lệ cảnh báo sai trên cuộc gọi thật."
    ],
    photo: "quan-sundew.webp",
    result: [
      "Best Anti-Fraud Solution and a top-five finish among 356 teams at the MoMo Tech Contest",
      "Giải pháp chống gian lận xuất sắc nhất và một trong 5 đội dẫn đầu trên 356 đội tại MoMo Tech Contest"
    ],
  },
  "meetmate": {
    intro: [
      "MeetMate helps meeting organisers distinguish suggestions from commitments and confirm who owns each task before sharing the meeting notes.",
      "MeetMate giúp người tổ chức phân biệt đề xuất với cam kết và xác nhận người phụ trách từng việc trước khi gửi biên bản."
    ],
    videos: [
      {"src":"meetmate-demo.mp4","poster":"meetmate-preview.webp","duration":"1:59"}
    ],
    links: [
      ["deck","https://drive.google.com/file/d/1wDVU58m4aVbsEPHsFO21XYoIQtfO1iec/view"],
      ["repo","https://github.com/PhuocDang2104/vnpt_ai_hackathon_meetmate"],
      ["site","https://vnpt-ai-hackathon-meetmate.vercel.app/"]
    ],
    problem: [
      "Everyone remembers the revised proposal is due on Friday. Who agreed to send it? In interviews with eight professionals, participants described rechecking decisions by email even when they had heard the whole discussion.",
      "Ai cũng nhớ hạn gửi đề xuất là thứ Sáu, nhưng ai đã nhận gửi? Trong các cuộc phỏng vấn với tám người đi làm, người tham gia kể rằng họ vẫn phải xác nhận lại quyết định qua email dù đã dự cả buổi họp."
    ],
    context: [
      "Interviewees reported waits of three to five days for a documented decision to reach the right people. Some revisited decisions two or three times a month because colleagues had left the same meeting with different expectations.",
      "Người được phỏng vấn cho biết có khi phải mất ba đến năm ngày để quyết định bằng văn bản đến đúng người. Có người phải trao đổi lại hai đến ba lần mỗi tháng vì đồng nghiệp hiểu khác nhau sau cùng một cuộc họp."
    ],
    solution: [
      "MeetMate carries a proposal from the agenda through the discussion to a reviewed task list. The organiser can see the wording behind every suggested assignment before sharing it.",
      "MeetMate theo dõi một đề xuất từ chương trình họp, qua phần thảo luận đến danh sách đầu việc đã duyệt. Người tổ chức có thể xem câu nói gốc trước khi xác nhận từng phân công."
    ],
    flow: [
      ["Before the meeting","The agenda brings the current proposal and the previous minutes together. Participants can check which version is under review and what the last meeting left open.","Trước cuộc họp","Tài liệu đề xuất hiện tại và biên bản kỳ trước nằm cùng chương trình họp. Người dự có thể kiểm tra phiên bản đang được bàn và những việc còn bỏ ngỏ."],
      ["During the discussion","“Could someone send the revision by Friday?” gives the assistant a task and a deadline. The draft leaves the owner blank until a participant accepts.","Trong cuộc họp","Câu “Có ai gửi giúp bản sửa trước thứ Sáu được không?” cho biết việc cần làm và hạn chót. Bản nháp để trống người phụ trách đến khi có người nhận."],
      ["When the minutes go out","A reply such as “The sales team will send it” gives the organiser a candidate to check. The organiser can read the exchange, confirm who actually agreed and correct the task before it reaches the shared minutes.","Khi gửi biên bản","Một câu như “Bên kinh doanh sẽ gửi” gợi ý nhóm phụ trách. Người tổ chức có thể đọc lại đoạn trao đổi, xác nhận người thực sự nhận việc và chỉnh đầu việc trước khi gửi biên bản."]
    ],
    visual: [
      "meetmate-live-1152.webp",
      "Meeting workspace",
      "Giao diện cuộc họp"
    ],
    tech: [
      ["Streaming speech","A FastAPI session receives audio over WebSocket and forwards it to VNPT SmartVoice through gRPC. Interim text updates the live view. Finalised segments feed the meeting timeline, recap and question-answering service.","Phiên âm theo luồng","Phiên FastAPI nhận âm thanh qua WebSocket rồi chuyển đến VNPT SmartVoice bằng gRPC. Văn bản tạm thời cập nhật trên màn hình. Các đoạn đã chốt được dùng để dựng dòng thời gian, tóm tắt và trả lời câu hỏi."],
      ["Which documents can support an answer?","The document service splits files into passages and stores their embeddings in pgvector. Search checks the meeting, project and file permissions before ranking passages. The assistant links to the passage a participant can open. If no permitted source supports the answer, it leaves the question unresolved.","Câu trả lời dựa vào tài liệu nào?","Dịch vụ tài liệu chia tệp thành từng đoạn và lưu vector biểu diễn trong pgvector. Trước khi xếp hạng các đoạn liên quan, hệ thống kiểm tra phạm vi cuộc họp, dự án và quyền đọc tệp. Câu trả lời dẫn về đoạn mà người hỏi được phép mở. Nếu không tìm thấy căn cứ trong các nguồn được phép truy cập, trợ lý để ngỏ câu hỏi."],
      ["Live recaps and final minutes","LangGraph keeps the transcript, agenda, topics and proposed actions in a shared meeting record. During the discussion, scheduled updates use a short window of recent speech and the most relevant passages. After the call, a second pass compares the live notes with the full transcript, speaker labels and earlier citations to catch decisions that changed later in the meeting.","Từ tóm tắt trực tiếp đến biên bản","LangGraph lưu lời thoại, chương trình họp, chủ đề và đầu việc đề xuất trong cùng hồ sơ cuộc họp. Khi cuộc họp đang diễn ra, mỗi lần cập nhật chỉ dùng đoạn hội thoại gần nhất và những trích dẫn liên quan. Sau cuộc họp, hệ thống đối chiếu ghi chú với toàn bộ lời thoại, thông tin người nói và các trích dẫn trước đó để phát hiện quyết định đã thay đổi."],
      ["Confirming a task","A proposed action is a structured record. The interface shows it for confirmation before execution. The service logs the action and uses its identity to prevent a retry from creating the same task twice.","Xác nhận đầu việc","Mỗi hành động đề xuất được lưu dưới dạng bản ghi có cấu trúc và hiển thị để người dùng duyệt trước khi chạy. Dịch vụ ghi nhật ký và dùng mã của hành động để tránh tạo việc trùng khi chạy lại."]
    ],
    diagram: [
      "meet-saar.webp",
      "Retrieval and routing by meeting stage",
      "Sơ đồ truy xuất tài liệu theo giai đoạn cuộc họp"
    ],
    refs: [
      ["Routing and retrieval","Điều phối và truy xuất","https://github.com/PhuocDang2104/vnpt_ai_hackathon_meetmate#saar-ai-architecture"],
      ["System diagram","Sơ đồ hệ thống","https://github.com/PhuocDang2104/vnpt_ai_hackathon_meetmate#architecture-diagrams"],
      ["Semifinal proposal","Đề xuất vòng bán kết","https://drive.google.com/file/d/1UPDvrK8p-zHu7vQEAWMrqB7o0avVU3w7/view?usp=drivesdk"]
    ],
    impact: [
      "Tuning the batch transcription service cut its CPU allocation by 75%. The benchmark recording took about three seconds longer to process.",
      "Sau tối ưu, dịch vụ phiên âm theo lô dùng ít hơn 75% số lõi CPU được cấp phát. Thời gian xử lý bản ghi thử nghiệm tăng khoảng ba giây."
    ],
    chart: {"title":["CPU cores allocated to batch transcription","Số lõi CPU dành cho phiên âm theo lô"],"bars":[["Original","Ban đầu",4],["Tuned","Sau tối ưu",1]],"unit":""},
    limit: [
      "The benchmark covers uploaded recordings. Measuring the effect on follow-up work would require tracking how quickly organisers confirm task owners and how often assignments need correction.",
      "Bài thử đo xử lý bản ghi tải lên. Để đánh giá khối lượng công việc sau họp, cần đo thời gian xác nhận người nhận việc và số lần phải sửa phân công."
    ],
    photo: "quan-meetmate.webp",
    result: [
      "Winner of the LPBank challenge and third place in Track 1 at the VNPT AI Hackathon",
      "Giải Nhất thử thách LPBank và giải Ba bảng The Dreamer tại VNPT AI Hackathon"
    ],
  },
  "greenflow": {
    intro: [
      "GreenFlow lets building operators simulate cooling changes in a digital twin and check the effect on occupied rooms before approving a new schedule.",
      "GreenFlow giúp người vận hành tòa nhà thử lịch điều hòa trên mô hình số và kiểm tra ảnh hưởng đến các phòng đang có người trước khi phê duyệt."
    ],
    videos: [
      {"drive":"1HsB9MiBNGpjz85jNnmaHBVh_j_4U6q8Z","poster":"phuoc-greenflow.webp"}
    ],
    links: [
      ["proposal","https://drive.google.com/file/d/1expbLqvl_nqb7l_nIQ04InQEt2j8Z15T/view"],
      ["repo","https://github.com/PhuocDang2104/green-flow-agentic-building-energy-control"],
      ["site","https://green-flow-agentic-building-energy.vercel.app/"]
    ],
    problem: [
      "A meeting is cancelled, leaving a conference room empty. Its cooling unit may still serve a busy office next door. The booking calendar alone cannot tell an operator whether turning down the cooling is safe for everyone sharing the unit.",
      "Cuộc họp bị hủy khiến phòng họp bỏ trống, nhưng cùng một thiết bị vẫn có thể làm mát văn phòng bên cạnh. Chỉ nhìn lịch đặt phòng, người vận hành khó biết giảm công suất sẽ ảnh hưởng đến ai."
    ],
    context: [
      "An interview with a building operator traced what happens after a spike in demand. The operator could already see the spike on a chart. The missing information was which occupied rooms would be affected by a change that afternoon.",
      "Trong buổi phỏng vấn về một đợt tăng tải, người vận hành đã thấy thời điểm tiêu thụ điện tăng trên biểu đồ. Thông tin còn thiếu là những phòng đang có người nào sẽ bị ảnh hưởng nếu điều chỉnh lịch ngay chiều hôm đó."
    ],
    solution: [
      "The operator can test a schedule against a digital twin covering 308 zones across eight floors before deciding whether to change the real building.",
      "Người vận hành có thể thử lịch trên mô hình số gồm 308 khu vực thuộc tám tầng trước khi quyết định có thay đổi lịch của tòa nhà thật hay không."
    ],
    flow: [
      ["Trace the shared equipment","Selecting the vacant meeting room highlights its cooling unit and the other spaces it serves. The operator checks the occupancy of those rooms before choosing a change.","Xác định thiết bị dùng chung","Khi chọn phòng họp trống, giao diện làm nổi bật thiết bị điều hòa và những phòng khác dùng chung thiết bị đó. Người vận hành kiểm tra tình trạng sử dụng từng phòng trước khi chọn phương án."],
      ["Compare the next five hours","The same time window shows the current schedule beside the proposed one. A lower demand curve is useful only if temperatures and air quality stay within the building’s operating limits.","So sánh năm giờ tiếp theo","Lịch hiện tại và lịch đề xuất được đặt cạnh nhau trên cùng khoảng thời gian. Mức giảm tải chỉ có ý nghĩa khi nhiệt độ và chất lượng không khí vẫn nằm trong giới hạn vận hành."],
      ["Record the decision","The operator reviews the affected zones and the reason for each warning. Approving or rejecting a change writes a decision to the demo log and leaves physical equipment untouched.","Ghi nhận quyết định","Người vận hành kiểm tra các khu vực bị ảnh hưởng và lý do của từng cảnh báo. Quyết định duyệt hoặc từ chối được lưu vào nhật ký demo. Thiết bị thật giữ nguyên trạng thái."]
    ],
    visual: [
      "flow-ui.webp",
      "Zone comparison",
      "So sánh từng khu vực"
    ],
    tech: [
      ["Static geometry, changing readings","An import step converts IFC building data into geometry for the 3D viewer. Stable object IDs join each surface to a room or piece of equipment. WebSocket updates change colours and heatmaps without rebuilding the model.","Hình học và trạng thái vận hành","Dữ liệu công trình IFC được chuyển thành hình học cho trình xem 3D. Mã định danh cố định nối từng bề mặt với phòng hoặc thiết bị. Dữ liệu qua WebSocket cập nhật màu và bản đồ nhiệt mà không cần dựng lại mô hình."],
      ["Finding related rooms","A PostgreSQL table stores relationships between zones and equipment. A recursive query follows those connections from a selected room to its cooling unit and back to every other zone on the same unit.","Tìm các phòng liên quan","Một bảng PostgreSQL lưu quan hệ giữa khu vực và thiết bị. Truy vấn đệ quy đi từ phòng đã chọn tới bộ điều hòa rồi tìm ngược lại tất cả khu vực dùng chung bộ đó."],
      ["Predicting the alternatives","EnergyPlus simulations and operating records provide the baseline. LightGBM estimates short-term load and temperature so the interface can compare candidate schedules before the operator acts.","Dự báo các phương án","Kết quả mô phỏng EnergyPlus và dữ liệu vận hành tạo mốc so sánh. LightGBM ước tính phụ tải và nhiệt độ trong ngắn hạn để giao diện so sánh các lịch trước khi người vận hành hành động."],
      ["Which changes need approval?","LangGraph assigns forecasting, schedule selection and simulation to separate steps. After each simulation, the policy engine returns one of three decisions. It can let the demo run the change, send it to an operator for approval, or reject it. The audit log keeps the reason and the simulation behind the decision.","Thay đổi nào cần phê duyệt?","LangGraph tách dự báo, chọn lịch và mô phỏng thành các bước riêng. Sau mỗi lần mô phỏng, bộ quy tắc cho phép chạy thay đổi trong bản demo, chuyển cho người vận hành phê duyệt hoặc từ chối. Nhật ký lưu cả lý do và kết quả mô phỏng dẫn đến quyết định đó."]
    ],
    diagram: [
      "green-graph.webp",
      "Proposed control architecture",
      "Sơ đồ kiến trúc điều khiển đề xuất"
    ],
    refs: [
      ["Building data","Dữ liệu công trình","https://github.com/PhuocDang2104/green-flow-agentic-building-energy-control#bim-ifc-and-3d-data-foundation"],
      ["Control logic","Logic điều khiển","https://github.com/PhuocDang2104/green-flow-agentic-building-energy-control#predictive-model-and-control-logic"]
    ],
    impact: [
      "A replay of half-hourly records from 1 March to 30 April 2024 held weather and occupancy constant. The proposed schedule used an estimated 8.82% less energy, equivalent to 30,913 kWh over 61 days.",
      "Mô phỏng dùng dữ liệu mỗi 30 phút từ ngày 1/3 đến 30/4/2024, giữ nguyên thời tiết và số người sử dụng. Lịch đề xuất ước tính giảm 8,82% điện năng, tương đương 30.913 kWh trong 61 ngày."
    ],
    chart: {"title":["Demand at the recorded peak on 19 April 2024","Phụ tải tại thời điểm ghi nhận đỉnh ngày 19/4/2024"],"bars":[["Recorded","Thực đo",875],["Modelled","Mô phỏng",796]],"unit":"kW"},
    limit: [
      "The simulation added no time outside comfort limits. Some violations were already present in the original schedule. A metered trial would be needed to measure changes to an actual electricity bill.",
      "Mô phỏng không làm tăng thời gian vượt ngưỡng tiện nghi. Lịch cũ vốn đã có một số thời điểm vượt ngưỡng. Vẫn cần thử nghiệm có công tơ đo để xác định tác động lên hóa đơn thực tế."
    ],
    photo: "quan-greenflow.webp",
    result: [
      "Top 33 of 439 registered teams at the Asian Hackathon for Green Future",
      "Top 33 trong 439 đội đăng ký Asian Hackathon for Green Future"
    ],
  },
  "pillars": {
    intro: [
      "PILLARS is a home monitoring prototype for people with Parkinson’s. A wristband flags possible falls and brief episodes when a person freezes mid-step.",
      "PILLARS là nguyên mẫu hỗ trợ theo dõi người mắc Parkinson tại nhà. Vòng tay phát hiện dấu hiệu té ngã hoặc đột ngột khựng bước khi đang đi."
    ],
    videos: [
      {"src":"https://phuoc-os.vercel.app/portfolio/projects/pillars/iot-challenge-2026.mp4","poster":"phuoc-pillars.webp","duration":"3:45"}
    ],
    links: [
      ["technical","https://github.com/baotrq/pillars-showcase#-edge-ai-on-the-wrist"],
      ["repo","https://github.com/baotrq/pillars-showcase"],
      ["site","https://icc26-pillars.vercel.app/"]
    ],
    problem: [
      "A brief change in someone’s walk can be hard to describe days later. Caregivers need a record of when it happened, including periods when the home internet was down.",
      "Một lần khựng bước chỉ kéo dài vài giây nên người bệnh khó mô tả lại sau nhiều ngày. Người chăm sóc cần biết thời điểm xảy ra sự việc, kể cả khi mạng trong nhà bị gián đoạn."
    ],
    context: [
      "At the next appointment, a family may remember that a walk stopped short but have no way to place it before or after a scheduled dose.",
      "Đến lần tái khám, gia đình có thể nhớ người bệnh từng khựng lại khi đi nhưng khó nhớ lúc đó là trước hay sau giờ uống thuốc."
    ],
    solution: [
      "Sensors on the wrist and ankle track movement. The wristband can sound a local alert while offline. A home station stores the event and syncs it to the caregiver app when the connection returns.",
      "Cảm biến ở cổ tay và cổ chân ghi nhận chuyển động. Vòng tay có thể phát cảnh báo tại chỗ khi mất mạng. Trạm tại nhà lưu sự kiện và đồng bộ với ứng dụng của người chăm sóc khi có kết nối trở lại."
    ],
    flow: [
      ["Pair the wearables","With the wearer’s consent, a caregiver links the home station and wristband to the wearer’s profile. The wristband also receives movement data from the ankle sensor.","Kết nối thiết bị đeo","Sau khi người đeo đồng ý, người chăm sóc liên kết trạm tại nhà và vòng tay với hồ sơ của họ. Vòng tay cũng nhận dữ liệu chuyển động từ cảm biến ở cổ chân."],
      ["Raise an alert at home","If the wristband detects a possible fall, it can sound an alarm even without Wi-Fi. The wearer can also say “help” to send an SOS.","Báo động tại chỗ","Khi phát hiện dấu hiệu té ngã, vòng tay có thể phát âm báo ngay cả khi mất Wi-Fi. Người đeo cũng có thể nói “help” để gửi tín hiệu cầu cứu."],
      ["Review the day","The caregiver app puts falls and SOS alerts first. On the home station, the family can compare changes in movement with scheduled dose times.","Xem lại diễn biến trong ngày","Ứng dụng của người chăm sóc ưu tiên hiển thị cảnh báo té ngã và tín hiệu cầu cứu. Trên trạm tại nhà, gia đình có thể đối chiếu thời điểm vận động thay đổi với lịch uống thuốc."]
    ],
    tech: [
      ["Synchronise two sensors","The wrist and ankle sensors sample motion 25 times a second. During training, LightGBM and TreeSHAP select 256 of the 1,122 features computed from each 2.56-second window.","Đồng bộ hai cảm biến","Cảm biến ở cổ tay và cổ chân lấy mẫu 25 lần mỗi giây. Trong quá trình huấn luyện, LightGBM và TreeSHAP chọn 256 trong số 1.122 đặc trưng tính từ mỗi đoạn tín hiệu dài 2,56 giây."],
      ["Two predictions every 640 milliseconds","An 8-bit temporal convolutional network runs on the wristband’s EFR32xG26 chip. It reads ten overlapping windows, each with 256 features. One output estimates the likelihood of freezing mid-step. A second assigns one of four states to the same movement, covering forward, backward and sideways falls as well as no fall.","Hai dự đoán sau mỗi 640 mili giây","Mạng tích chập theo thời gian được lượng tử hóa về 8 bit và chạy trên chip EFR32xG26 của vòng tay. Mạng đọc mười cửa sổ chồng lấn, mỗi cửa sổ gồm 256 đặc trưng. Một đầu ra ước tính khả năng khựng bước. Đầu còn lại phân loại cùng chuyển động thành ngã về trước, sau, sang bên hoặc không ngã."],
      ["Why the alarm still works offline","The first microcontroller runs the motion model and drives the buzzer directly. It passes a compact event over UART to a second controller, which handles voice commands and sends alerts over Bluetooth to the home station. A delay in that link does not delay the buzzer.","Vì sao mất mạng vẫn có cảnh báo","Vi điều khiển thứ nhất chạy mô hình chuyển động và điều khiển còi trực tiếp. Nó gửi bản tin sự kiện qua UART sang vi điều khiển thứ hai, nơi xử lý lệnh nói và chuyển cảnh báo qua Bluetooth về trạm tại nhà. Đường truyền này có chậm thì còi vẫn kêu ngay trên vòng tay."],
      ["Keep one record per event","The Raspberry Pi saves each Bluetooth message locally before syncing it. A unique event ID lets the server recognise retries after a network outage and avoid counting the same fall twice.","Ghi mỗi sự kiện một lần","Raspberry Pi lưu từng bản tin nhận qua Bluetooth trước khi đồng bộ. Nhờ mã riêng của từng sự kiện, máy chủ nhận ra bản tin gửi lại khi có mạng và tránh ghi trùng một lần ngã."]
    ],
    refs: [
      ["Wristband design","Thiết kế vòng tay","https://github.com/baotrq/pillars-showcase#-the-wristband"],
      ["Model evaluation","Đánh giá mô hình","https://phuoc-os.vercel.app/work/pillars#results"]
    ],
    impact: [
      "On records from participants excluded from training, the wristband classified episodes of freezing and distinguished four fall states. A separate device test measured how quickly it could make a prediction.",
      "Trên dữ liệu của những người không có trong tập huấn luyện, vòng tay phát hiện khựng bước và phân biệt bốn trạng thái ngã. Một bài thử riêng trên thiết bị đo thời gian đưa ra dự đoán."
    ],
    metrics: [
      ["90.49%","F1 for detecting freezing of gait","90,49%","Điểm F1 khi nhận diện khựng bước"],
      ["87.46%","Macro-F1 across the four fall categories","87,46%","Điểm macro-F1 cho bốn trạng thái té ngã"],
      ["18.89%","Less time per inference with hardware acceleration versus CPU alone, over 100 runs","18,89%","Mức giảm thời gian suy luận khi dùng bộ tăng tốc so với chỉ dùng CPU qua 100 lần chạy"]
    ],
    limit: [
      "In 100 runs on the same chip, partial hardware acceleration cut average inference time from 236.3 to 191.6 milliseconds. An alert signals a possible event for review.",
      "Trong 100 lượt chạy trên cùng chip, tăng tốc một phần bằng phần cứng giúp giảm thời gian suy luận trung bình từ 236,3 xuống 191,6 mili giây. Cảnh báo cho biết có sự kiện cần kiểm tra lại."
    ],
    photo: "awards/pa-pillars.webp",
    result: [
      "Second place out of 687 teams at the FPT × Silicon Labs IoT Challenge",
      "Giải Nhì trong 687 đội tại FPT × Silicon Labs IoT Challenge"
    ],
  },
  "savina": {
    title: "SAVINA",
    intro: [
      "SAVINA tracks donated food from the warehouse to the last mile. Relief teams can see what needs to go out first and which households can use it.",
      "SAVINA theo dõi thực phẩm cứu trợ từ kho đến chặng giao hàng cuối. Đội cứu trợ có thể xác định lô nào cần xuất trước và hộ nào có thể sử dụng."
    ],
    videos: [
      {"src":"https://truongminhdatportfolio.io.vn/videos/savina-demo.mp4","poster":"https://truongminhdatportfolio.io.vn/videos/savina-poster.jpg","duration":"0:37","label":["Warehouse","Nhà kho"]},
      {"src":"https://truongminhdatportfolio.io.vn/videos/savina-hardware.mp4","poster":"https://truongminhdatportfolio.io.vn/videos/savina-hardware-poster.jpg","duration":"0:33","label":["RFID reader","Đầu đọc RFID"]}
    ],
    links: [
      ["deck","https://truongminhdatportfolio.io.vn/docs/savina-presentation.pdf"],
      ["repo","https://github.com/hoaianthai345/Hackathon_HumanLog_SAVINA"]
    ],
    problem: [
      "Donated food can expire in storage. A delivery can also miss its purpose if a household receives ingredients it has no kitchen to prepare.",
      "Thực phẩm quyên góp có thể hết hạn trong kho. Ngay cả khi giao kịp, hộ nhận nguyên liệu vẫn có thể không sử dụng được nếu thiếu bếp nấu."
    ],
    context: [
      "FoodBank Vietnam could move donations quickly through its partner network. Reaching people in informal settlements was harder. Some homes had no address on the map, while some recipients had no way to get to a collection point. A dispatcher needed to know where a volunteer could meet each household and how long the food would keep on the way.",
      "FoodBank Vietnam có thể chuyển thực phẩm nhanh qua mạng lưới đối tác. Khó khăn nằm ở chặng giao đến các khu trọ và khu dân cư tự phát. Có nhà không hiện trên bản đồ, có người không thể tự đến điểm phát. Điều phối viên cần biết tình nguyện viên có thể gặp từng hộ ở đâu và thực phẩm còn bảo quản được bao lâu trên đường."
    ],
    solution: [
      "The prototype tracks each batch of food from check-in to dispatch. The proposed distribution plan uses the remaining shelf life and each household’s cooking facilities to decide what should go where.",
      "Nguyên mẫu theo dõi từng lô thực phẩm từ khi nhập đến lúc xuất kho. Phương án phân phối dựa vào hạn dùng còn lại và điều kiện nấu ăn của từng hộ để xác định nên giao gì tới đâu."
    ],
    flow: [
      ["Choose a pickup route","A donor registers what is available and whether they can drop it off. The proposed plan sends fresh ingredients to a nearby storage hub by refrigerated truck and lets couriers take cooked meals straight to a distribution point.","Chọn cách tiếp nhận","Người quyên góp đăng ký loại thực phẩm và cho biết có thể tự mang đến điểm nhận hay không. Theo phương án đề xuất, xe lạnh chở nguyên liệu tươi về kho gần nhất, còn người giao hàng đưa suất ăn đã nấu thẳng đến điểm phát."],
      ["Pick the next batch","Warehouse staff scan incoming boxes and group similar items with close expiry dates. The earliest date in each group determines which batch should leave first, even if it arrived later.","Chọn lô cần xuất trước","Nhân viên kho quét thẻ trên từng thùng rồi gom thực phẩm cùng loại có hạn dùng gần nhau. Mỗi nhóm lấy hạn ngắn nhất làm mốc, nên lô nhập sau vẫn có thể được xuất trước."],
      ["Match the food to the household","A volunteer marks the household on a map and records whether it has a kitchen. A coordinator can reserve a cooked meal for someone who cannot prepare ingredients and arrange a handoff at home or at a nearby meeting point.","Chọn phần ăn phù hợp với từng hộ","Tình nguyện viên đánh dấu vị trí từng hộ trên bản đồ và ghi nhận nhà có bếp hay không. Điều phối viên có thể dành suất ăn nấu sẵn cho hộ không có bếp rồi hẹn giao tận nhà hoặc tại điểm gần đó."]
    ],
    tech: [
      ["RFID inventory log","A switch selects check-in or dispatch, with green and red LEDs showing the active mode. Each RFID scan writes the item, warehouse, expiry date, time and direction of movement to Google Sheets.","Sổ kho dùng thẻ RFID","Nhân viên gạt công tắc trên đầu đọc để chọn nhập kho hoặc xuất kho, tương ứng với đèn xanh và đèn đỏ. Mỗi lần quét thẻ RFID, thiết bị ghi tên hàng, kho, hạn dùng, thời điểm và loại giao dịch vào Google Sheets."],
      ["Restricted-area alerts","A lightweight YOLO model processes video from ESP32-CAM boards and drones. A detection inside a restricted zone triggers an alert on the warehouse dashboard so staff can check the area.","Cảnh báo tại khu vực hạn chế","Mô hình YOLO gọn nhẹ phân tích video từ camera ESP32-CAM và thiết bị bay. Khi phát hiện có người trong vùng hạn chế, hệ thống gửi cảnh báo lên màn hình giám sát để nhân viên kho kiểm tra."],
      ["Household records and routing","The Flask app checks the map coordinates before saving a household’s location and kitchen access. The routing proposal uses K-means to group nearby stops, then considers vehicle capacity and remaining shelf life when planning each trip.","Dữ liệu hộ nhận và phương án chia tuyến","Ứng dụng Flask kiểm tra tọa độ trước khi lưu vị trí và thông tin về bếp của từng hộ. Phương án chia tuyến dùng K-means để gom các điểm giao gần nhau, rồi xét tải trọng xe và thời gian bảo quản còn lại khi xếp chuyến."]
    ],
    refs: [
      ["Household records","Hồ sơ hộ nhận","https://github.com/hoaianthai345/Hackathon_HumanLog_SAVINA/blob/master/app/volunteer/routes.py"]
    ],
    impact: [
      "The prototype demonstrated stock logging and alerts for restricted areas. Delivery routing remained a proposal, with no field measurement of food waste or delivery times.",
      "Nguyên mẫu đã trình diễn việc ghi nhận xuất nhập kho và cảnh báo khi có người vào khu vực hạn chế. Phần chia tuyến vẫn ở mức đề xuất, chưa có số đo thực tế về lượng thực phẩm hao hụt hoặc thời gian giao hàng."
    ],
    limit: [
      "The three-year plan set a target of 60,000 meals per month. A field trial would need to track how many meals reached households on time and how much food spoiled in transit.",
      "Kế hoạch đặt mục tiêu cung cấp 60.000 suất ăn mỗi tháng vào năm thứ ba. Khi thử nghiệm thực địa, cần theo dõi số suất đến tay người nhận đúng hẹn và lượng thực phẩm hư hỏng trên đường."
    ],
    photo: "dat-savina.webp",
    result: [
      "Third place in the university track at the Humanitarian Logistics Hackathon",
      "Giải Ba bảng sinh viên tại Hackathon Logistics Nhân đạo"
    ],
  },
  "minute": {
    intro: [
      "MINUTE turns recorded meetings and lessons into searchable notes. Each answer links back to the moment a decision was made or a concept was explained.",
      "MINUTE chuyển bản ghi cuộc họp và bài giảng thành ghi chú có thể tra cứu. Mỗi câu trả lời dẫn về thời điểm đưa ra quyết định hoặc giải thích khái niệm."
    ],
    videos: [
      {"src":"https://phuoc-os.vercel.app/portfolio/projects/minute/stanford-study.mp4","poster":"https://phuoc-os.vercel.app/portfolio/projects/minute/stanford-study.jpg","duration":"0:30"}
    ],
    links: [
      ["meeting","https://drive.google.com/file/d/1UPDvrK8p-zHu7vQEAWMrqB7o0avVU3w7/view?usp=drivesdk"],
      ["repo","https://github.com/PhuocDang2104/minute-lpbank-vnpt"],
      ["site","https://minute-lpbank-vnpt.vercel.app/"]
    ],
    problem: [
      "A transcript preserves what someone said, but a reference to “this diagram” is hard to follow without the slide that was on screen. Finding that moment can mean replaying most of the session.",
      "Bản phiên âm lưu được lời nói nhưng câu “nhìn vào sơ đồ này” rất khó hiểu nếu thiếu slide lúc đó. Người xem có thể phải tua lại gần hết buổi để tìm đúng đoạn."
    ],
    context: [
      "In the Stanford CS231n demo, the lecturer asks for the size of AlexNet’s first output. The transcript captures the question. The image dimensions, filter size and step between positions are on a slide. A learner who misses that slide has the question without the numbers needed to solve it.",
      "Trong bản demo bài giảng CS231n của Stanford, giảng viên hỏi kích thước đầu ra của lớp đầu tiên trong AlexNet. Bản phiên âm ghi lại câu hỏi, còn kích thước ảnh, kích thước bộ lọc và bước trượt nằm trên slide. Nếu bỏ lỡ slide, người học đọc được đề nhưng thiếu dữ kiện để tính."
    ],
    solution: [
      "MINUTE pairs speech with what appeared on screen. Meeting mode drafts decisions and action items. Study mode lets learners ask about a concept, jump to the explanation and practise with quiz questions.",
      "MINUTE ghép lời nói với nội dung trên màn hình. Chế độ họp tổng hợp quyết định và đầu việc. Chế độ học cho phép hỏi về khái niệm, xem lại đúng đoạn giải thích và làm câu hỏi ôn tập."
    ],
    flow: [
      ["Pause at the diagram","At 4 minutes 51 seconds in the lecture, the learner pauses on the AlexNet diagram. They can ask in Vietnamese why the first layer produces a 55 × 55 × 96 output, with the current frame attached.","Dừng ở sơ đồ cần hỏi","Ở phút thứ 4 giây 51 của bài giảng, người học dừng video tại sơ đồ AlexNet. Họ có thể đính kèm khung hình và hỏi bằng tiếng Việt vì sao lớp đầu tiên cho đầu ra 55 × 55 × 96."],
      ["Work through the numbers","An 11 × 11 filter moves four pixels at a time across a 227 × 227 image. That gives (227 − 11) ÷ 4 + 1 = 55 positions along each side, and each of the 96 filters produces one output channel.","Tính từng chiều của đầu ra","Bộ lọc 11 × 11 trượt mỗi lần 4 điểm ảnh trên ảnh 227 × 227. Mỗi chiều có (227 − 11) ÷ 4 + 1 = 55 vị trí, còn 96 bộ lọc tạo ra 96 kênh đầu ra."],
      ["Check the source","The learner can select a citation to replay the passage or reopen the exact frame behind the answer. They can then ask a follow-up or use the lesson’s review questions to practise the calculation.","Đối chiếu với bài giảng","Người học bấm vào nguồn để nghe lại đoạn giảng hoặc mở đúng khung hình dùng trong câu trả lời. Sau đó, họ có thể hỏi tiếp hoặc dùng câu hỏi ôn tập để tự tính lại."]
    ],
    tech: [
      ["Time-coded transcripts","The lesson worker imports timed captions or transcribes the audio in batches. PostgreSQL saves each passage and its start and end times together with processing progress, so learners can ask questions before the full recording is ready.","Phiên âm theo mốc thời gian","Hệ thống đọc phụ đề có sẵn hoặc phiên âm từng đoạn âm thanh. PostgreSQL lưu nội dung, thời điểm bắt đầu và kết thúc của từng đoạn cùng tiến độ xử lý, nên người học có thể hỏi khi hệ thống vẫn đang phiên âm."],
      ["Which part of the lecture is relevant?","MINUTE selects transcript passages that overlap the 18 seconds before a pause and the 12 seconds after it. Pausing at 4:51 brings in the explanation from 4:33 to 5:03. For a question about the diagram, MINUTE also passes the frame at the pause to the model.","Đoạn nào trong bài giảng liên quan đến câu hỏi?","MINUTE chọn các đoạn lời giảng trong khoảng 18 giây trước và 12 giây sau lúc tạm dừng. Nếu dừng ở 4:51, hệ thống lấy phần giải thích từ 4:33 đến 5:03. Với câu hỏi về sơ đồ, hệ thống gửi thêm khung hình tại lúc dừng cho mô hình."],
      ["Verified playback links","The server checks up to four passage IDs from the tutor against the selected transcript and builds replay links from their saved start times. A cited frame links to the exact playback position.","Kiểm tra liên kết phát lại","Máy chủ đối chiếu tối đa bốn mã đoạn trích do trợ lý gửi về với các đoạn đã chọn và tạo liên kết từ thời điểm bắt đầu đã lưu. Nếu câu trả lời dùng khung hình, liên kết dẫn về đúng vị trí người học đã dừng."]
    ],
    refs: [
      ["Transcript worker","Xử lý bản ghi","https://github.com/PhuocDang2104/minute-lpbank-vnpt/blob/main/backend/app/workers/youtube_worker.py"],
      ["Tutor logic","Cách trợ lý truy xuất","https://github.com/PhuocDang2104/minute-lpbank-vnpt/blob/main/backend/app/services/lesson_chat.py"]
    ],
    impact: [
      "The lecture demo shows how a learner can check an answer against the calculation on the original slide and replay the explanation from the same moment.",
      "Trong bản demo, người học có thể đối chiếu câu trả lời với phép tính trên slide gốc rồi nghe lại lời giảng đúng tại thời điểm đó."
    ],
    limit: [
      "The study feature came after the original meeting assistant. A classroom trial would be needed to measure study time and recall.",
      "Tính năng học tập được phát triển sau phiên bản trợ lý cuộc họp. Cần thử nghiệm trong lớp để đo thời gian ôn tập và mức độ ghi nhớ."
    ],
    result: [
      "First prize in AI Product at SV.STARTUP UEH and selection for the national round",
      "Giải Nhất hạng mục Sản phẩm AI tại SV.STARTUP UEH và được chọn vào vòng toàn quốc"
    ],
  },
  "atoms": {
    intro: [
      "ATOMS lets bank staff build an AI agent by describing a task or showing it on screen. They can test the steps on sample records and choose where a person must approve the result.",
      "ATOMS giúp nhân viên ngân hàng tạo trợ lý AI bằng cách mô tả công việc hoặc thao tác mẫu trên màn hình. Họ có thể chạy thử trên hồ sơ mẫu và chọn bước cần người phê duyệt."
    ],
    videos: [
      {"src":"atoms-tour.mp4","poster":"atoms.webp","duration":"0:21","label":["Product tour","Tổng quan"]},
      {"src":"atoms-pip.webm","poster":"atoms-pip.webp","duration":"0:14","label":["Pip","Pip"]}
    ],
    links: [
      ["architecture","https://github.com/PhuocDang2104/hongkong-agent-factory/blob/main/docs/ATOMS-Hong-Kong.pdf"],
      ["repo","https://github.com/PhuocDang2104/hongkong-agent-factory"],
      ["site","https://atoms-hongkong.duckdns.org/"]
    ],
    problem: [
      "Two contracts with the same supplier can be at different stages. To see which one needs a reminder, a procurement officer has to check the contract, supplier record, risk assessment and recent emails.",
      "Hai hợp đồng của cùng một nhà cung cấp có thể đang ở hai giai đoạn khác nhau. Để biết hợp đồng nào cần nhắc, chuyên viên mua sắm phải đối chiếu hợp đồng, hồ sơ nhà cung cấp, đánh giá rủi ro và email gần nhất."
    ],
    context: [
      "A missing document may arrive just as someone prepares a reminder. A useful workflow has to show which record led to the draft, what changed since the last check and who can let the message go out.",
      "Tài liệu còn thiếu có thể đến đúng lúc nhân viên đang soạn thư nhắc. Quy trình cần cho biết bản nháp dựa trên hồ sơ nào, dữ liệu đã thay đổi ra sao và ai có quyền gửi."
    ],
    solution: [
      "The Supplier Status Tracker brings the four sources into one review sheet. The officer can open the evidence for each row, check the proposed next step and approve a reminder separately.",
      "Supplier Status Tracker đưa bốn nguồn dữ liệu vào một bảng xét duyệt. Chuyên viên có thể xem căn cứ của từng dòng, kiểm tra bước xử lý đề xuất và duyệt riêng từng thư nhắc."
    ],
    flow: [
      ["Show the task","A recording shows how the officer checks a supplier. Pip asks about decisions the recording cannot reveal, such as which document wins when dates disagree.","Làm mẫu","Bản ghi cho thấy chuyên viên kiểm tra nhà cung cấp như thế nào. Pip hỏi thêm những quy tắc khó suy ra từ thao tác, chẳng hạn ưu tiên tài liệu nào khi ngày tháng khác nhau."],
      ["Review the exceptions","Two agreements for the same supplier have waited 39 days and three days respectively in the sample data. Checking each row separately avoids treating the newer agreement as overdue.","So sánh ngoại lệ","Trong dữ liệu mẫu, hai hợp đồng của cùng nhà cung cấp đã chờ lần lượt 39 ngày và ba ngày. Xem riêng từng dòng giúp tránh nhắc nhầm hợp đồng mới."],
      ["Decide what leaves the workspace","The officer approves the status sheet before generating email drafts. Sending a draft to the test outbox requires a separate decision.","Kiểm soát thư gửi đi","Chuyên viên duyệt bảng trạng thái trước khi tạo thư nháp. Để gửi từng thư vào hộp thư thử nghiệm, người dùng cần xác nhận riêng."]
    ],
    tech: [
      ["Interpreting a demonstration","Skill Recorder collects a screen demonstration. Pip combines the observed actions with answers about sources, exceptions and approval requirements. A suggested automation remains a proposal until the user accepts it.","Đọc thao tác mẫu","Skill Recorder ghi nhận thao tác trên màn hình. Pip kết hợp thao tác với câu trả lời về nguồn, ngoại lệ và yêu cầu phê duyệt. Đề xuất tự động hóa chỉ được chuyển thành quy trình khi người dùng đồng ý."],
      ["Building an editable graph","LangGraph retrieves permitted context, selects skills and checks their inputs against the task. React Flow renders the steps on Canvas with explicit connections, branches and points where a person must decide.","Dựng quy trình có thể chỉnh sửa","LangGraph lấy ngữ cảnh theo quyền, chọn kỹ năng và kiểm tra đầu vào theo yêu cầu. React Flow hiển thị trên Canvas các bước, đường nối, nhánh và điểm cần người quyết định."],
      ["Two contracts with the same supplier","The tracker checks the latest risk assessment for each contract. In one test, an email summary said “Cleared. Ready to sign.” AR-26001 still had an open review, while AR-26009 had cleared. Reversing the order of the records left the pending contract under review.","Hai hợp đồng của cùng một nhà cung cấp","Hệ thống kiểm tra đánh giá rủi ro mới nhất của từng hợp đồng. Trong một bài thử, bản tóm tắt email cho biết có thể ký. AR-26001 vẫn hiện chờ duyệt vì còn đánh giá chưa hoàn tất, trong khi AR-26009 đã đủ điều kiện. Đảo thứ tự các bản ghi vẫn cho cùng kết quả."],
      ["Running and reviewing","FastAPI tracks execution and approvals. Server-sent events stream progress to the browser. PostgreSQL keeps workflow versions and decisions, while document search uses full-text queries and pgvector to retrieve supporting records.","Chạy và kiểm tra","FastAPI quản lý trạng thái chạy và phê duyệt. Server-sent events truyền tiến độ về trình duyệt. PostgreSQL lưu phiên bản quy trình và quyết định. Tìm kiếm toàn văn kết hợp pgvector truy xuất tài liệu làm căn cứ."]
    ],
    refs: [
      ["System architecture","Kiến trúc hệ thống","https://github.com/PhuocDang2104/hongkong-agent-factory#system-architecture"],
      ["Contract tests","Kiểm thử hợp đồng","https://github.com/PhuocDang2104/hongkong-agent-factory/blob/main/docs/acceptance.md#supplier-order-check"]
    ],
    impact: [
      "In the supplier test, each approved reminder reached the test outbox once. The workflow blocked six unapproved attempts and six attempts to resend a message.",
      "Trong bài thử nhà cung cấp, mỗi thư đã duyệt đến hộp thư thử nghiệm đúng một lần. Quy trình chặn sáu lượt gửi chưa duyệt và sáu lượt gửi trùng."
    ],
    metrics: [
      ["10 / 10","Expected contract outcomes matched","10 / 10","Trạng thái hợp đồng đúng dự kiến"],
      ["40 / 40","Source references matched","40 / 40","Tham chiếu khớp nguồn"],
      ["6 / 6","Approved reminders delivered once","6 / 6","Thư đã duyệt được gửi đúng một lần"]
    ],
    limit: [
      "The test used synthetic records. Processing time and error rates in a live bank remain unmeasured.",
      "Bài thử dùng dữ liệu mô phỏng. Chưa có số đo thời gian xử lý và tỷ lệ lỗi trong hoạt động ngân hàng thực tế."
    ],
  },
  "scent": {
    intro: [
      "S.C.E.N.T. is a smart perfume shelf. It recommends fragrances from a shopper’s own description, tracks which bottles they pick up and listens for drops.",
      "S.C.E.N.T. là kệ nước hoa thông minh. Kệ gợi ý mùi hương theo mô tả của khách, ghi nhận chai được nhấc lên và phát hiện tiếng chai rơi."
    ],
    links: [
      ["pptx","https://raw.githubusercontent.com/PhuocDang2104/Phuoc_Portfolio_Official/main/public/images/iot_challenge/Edgelectronix.pptx"],
      ["repo","https://github.com/PhuocDang2104/raspi4-edgelectronix"]
    ],
    problem: [
      "A shopper may know they want a light citrus scent under a certain price but have no idea which bottles to try. A list of product names gives them little guidance.",
      "Khách có thể muốn một mùi cam chanh nhẹ trong tầm giá nhất định nhưng chưa biết nên thử chai nào. Danh sách tên sản phẩm khó giúp họ lựa chọn."
    ],
    context: [
      "At the same shelf, staff need to know whether a shopper simply lifted a bottle to try it or a bottle hit the floor. A sensor that only tracks an empty spot cannot tell the difference.",
      "Nhân viên cũng cần biết khách vừa nhấc chai nước hoa lên để thử hay chai đã rơi xuống sàn. Chỉ biết vị trí trên kệ đang trống thì chưa đủ để phân biệt hai tình huống này."
    ],
    solution: [
      "Shoppers describe their preferences in everyday language. The shelf ranks matching fragrances, checks which recommended bottles get picked up and alerts staff when it detects the sound of a bottle falling.",
      "Khách mô tả sở thích bằng lời tự nhiên. Kệ xếp hạng các mùi phù hợp, đối chiếu chai được nhấc lên với danh sách gợi ý và báo cho nhân viên khi phát hiện tiếng chai rơi."
    ],
    flow: [
      ["Describe a scent","On the shelf’s touchscreen, the shopper can type a request in their own words or select preferences such as scent notes, price and how long the fragrance should last.","Mô tả mùi hương","Trên màn hình cảm ứng của kệ, khách có thể tự viết yêu cầu hoặc chọn các tiêu chí như nốt hương, mức giá và độ lưu hương."],
      ["Compare three options","The screen shows the closest match and two alternatives. When the shopper picks up a bottle, the shelf checks whether it appeared among the suggestions.","So sánh ba lựa chọn","Màn hình hiển thị mùi phù hợp nhất cùng hai lựa chọn khác. Khi khách nhấc một chai lên, kệ đối chiếu chai đó với danh sách vừa gợi ý."],
      ["Rate the fragrance and the match","The shopper can score the perfume and the recommendation separately. A scent can fit the request even if the shopper dislikes it after trying it.","Đánh giá mùi hương và gợi ý","Khách có thể chấm điểm riêng cho nước hoa và cho gợi ý của hệ thống. Một mùi có thể đúng với yêu cầu ban đầu nhưng khách vẫn không thích khi thử trực tiếp."]
    ],
    tech: [
      ["Turn words into preferences","A spaCy model identifies eight types of preferences, including scent notes and budget. A Raspberry Pi 4 sends the extracted values to the ranking chip over a serial connection.","Tách tiêu chí từ lời mô tả","Mô hình spaCy nhận diện tám nhóm tiêu chí, trong đó có nốt hương và ngân sách. Raspberry Pi 4 gửi các giá trị vừa trích xuất đến chip xếp hạng qua cổng nối tiếp."],
      ["Rank fragrances on the shelf","A neural network reduces 260 features to 64 values. The EFR32xG24 chip compares this representation with each fragrance using cosine similarity to find the closest matches.","Xếp hạng ngay trên kệ","Mạng nơ-ron rút gọn 260 đặc trưng thành 64 giá trị. Chip EFR32xG24 dùng độ tương đồng cosine để so sánh bộ giá trị này với từng loại nước hoa và tìm ra các mùi phù hợp nhất."],
      ["Listen for a dropped bottle","A separate EFR32xG26 chip analyses sound patterns independently of the pickup sensors. Its model learned to distinguish drops from background noise using about 4,500 recordings.","Nhận diện tiếng chai rơi","Chip EFR32xG26 phân tích âm thanh độc lập với các cảm biến ghi nhận thao tác nhấc chai. Mô hình học cách phân biệt tiếng chai rơi với tiếng ồn xung quanh từ khoảng 4.500 bản ghi."]
    ],
    refs: [
      ["Shelf interface","Giao diện trên kệ","https://github.com/PhuocDang2104/raspi4-edgelectronix/blob/main/web-flask/templates/smartlcd.html"]
    ],
    impact: [
      "The complete prototype could match a request to a physical shelf, register a pickup and detect a drop on separate devices.",
      "Nguyên mẫu hoàn chỉnh có thể đối chiếu yêu cầu với sản phẩm trên kệ, ghi nhận lúc nhấc chai và phát hiện tiếng rơi bằng các thiết bị riêng."
    ],
    metrics: [
      ["92.38%","F1 for extracting preferences from shopper requests","92,38%","Điểm F1 khi trích xuất tiêu chí từ yêu cầu của khách"],
      ["5,000+","Labelled interactions in the project dataset","5.000+","Lượt tương tác đã gán nhãn trong bộ dữ liệu"],
      ["50+","Products represented in those interactions","50+","Mã sản phẩm xuất hiện trong các lượt tương tác đó"]
    ],
    limit: [
      "The F1 score measures how well the model identifies preferences in text. The evaluation did not track how often shoppers bought a recommended bottle.",
      "Điểm F1 phản ánh khả năng nhận diện tiêu chí trong câu chữ. Thử nghiệm chưa đo tỷ lệ khách mua nước hoa được gợi ý."
    ],
    photo: "awards/pa-scent.webp",
    result: [
      "Second place at the FPT × Silicon Labs IoT Challenge",
      "Giải Nhì tại FPT × Silicon Labs IoT Challenge"
    ],
  },
  "software-factory": {
    intro: [
      "Software Factory turns a feature request into a working prototype, GitHub issues and tested code. A reviewer can follow each change from the initial request to staging.",
      "Software Factory chuyển yêu cầu tính năng thành bản mẫu, đầu việc trên GitHub và mã đã kiểm thử. Người duyệt có thể theo dõi từng thay đổi từ yêu cầu ban đầu đến môi trường thử nghiệm."
    ],
    links: [
      ["site","https://software-factory-pi-seven.vercel.app/"]
    ],
    problem: [
      "Parallel coding agents can make conflicting edits or build against different assumptions. A reviewer needs to see which requirements each change covers and how much the work costs.",
      "Nhiều tác tử lập trình chạy song song có thể sửa trùng tệp hoặc hiểu khác nhau về yêu cầu. Người duyệt cần biết mỗi thay đổi đáp ứng tiêu chí nào và chi phí thực hiện là bao nhiêu."
    ],
    context: [
      "Consider a to-do app with user accounts and drag-to-reorder. Even a small change crosses the data model, the interface and the tests. Two agents can both finish their tickets and still disagree about how a task is stored.",
      "Một ứng dụng quản lý việc cần làm có tài khoản và tính năng kéo thả đã liên quan đến cấu trúc dữ liệu, giao diện và kiểm thử. Hai tác tử có thể hoàn thành đầu việc riêng nhưng lại lưu cùng một công việc theo hai cách khác nhau."
    ],
    solution: [
      "A planning agent clarifies the request and builds a clickable prototype for approval. It divides the agreed scope into tickets. A shared dashboard tracks progress, test results and spending for each run.",
      "Tác tử lập kế hoạch làm rõ yêu cầu và dựng bản mẫu tương tác để duyệt. Phạm vi đã thống nhất được chia thành từng đầu việc. Bảng điều khiển hiển thị tiến độ, kết quả kiểm thử và chi phí mỗi lượt chạy."
    ],
    flow: [
      ["Agree on the behaviour","The Nexora demo starts with four scope questions. The resulting six-screen prototype shows how the same interactions should look at desktop, tablet and phone widths.","Thống nhất hành vi","Bản demo Nexora bắt đầu bằng bốn câu hỏi làm rõ phạm vi. Bản mẫu gồm sáu màn hình cho thấy cùng một thao tác ở kích thước máy tính, máy tính bảng và điện thoại."],
      ["Split by feature","The approved prototype becomes a GitHub epic. Adding a task, marking it complete and filtering the list become independent tickets with their own tests.","Chia theo tính năng","Bản mẫu được duyệt trở thành một epic trên GitHub. Thêm việc, đánh dấu hoàn tất và lọc danh sách là những đầu việc có bài kiểm thử riêng."],
      ["Review the combined build","The reviewer follows each run and resolves questions from the agents. The integrated build stops at staging so a person decides when to release it.","Kiểm tra bản tích hợp","Người duyệt theo dõi lượt chạy và xử lý những điểm tác tử cần làm rõ. Bản tích hợp dừng ở môi trường thử nghiệm để người phụ trách quyết định thời điểm phát hành."]
    ],
    tech: [
      ["Shared contracts","The first batch defines common types, extension points and the test harness. Later tickets own separate file paths. A dependency such as drag-to-reorder waits until the underlying list behaviour exists.","Quy ước dùng chung","Đợt đầu định nghĩa kiểu dữ liệu, điểm mở rộng và bộ khung kiểm thử. Các đầu việc sau phụ trách đường dẫn tệp riêng. Tính năng kéo thả phải đợi danh sách cơ bản hoạt động."],
      ["Parallel runners","A Node.js runner connects Claude Code, Git and GitHub. Up to four agents work in isolated Git worktrees. Each starts from acceptance tests and submits changes for review after the tests pass.","Chạy song song","Tiến trình Node.js kết nối Claude Code, Git và GitHub. Tối đa bốn tác tử chạy trên các Git worktree tách biệt. Mỗi tác tử bắt đầu bằng kiểm thử nghiệm thu và chuyển mã sang bước duyệt khi đã đạt yêu cầu."],
      ["Integration and cost tracking","Vitest checks behaviour inside each ticket and Playwright exercises the merged app in a browser. A stream of runner events feeds the dashboard with tool activity, token usage and the cost reported for each run.","Tích hợp và theo dõi chi phí","Vitest kiểm tra hành vi trong từng đầu việc. Playwright chạy ứng dụng đã tích hợp trên trình duyệt. Luồng sự kiện cập nhật thao tác công cụ, số token và chi phí ghi nhận của từng lượt chạy lên bảng điều khiển."]
    ],
    impact: [
      "The public Nexora example used 42 agent runs across three batches for one to-do app. At most four tickets ran concurrently.",
      "Ví dụ Nexora công khai dùng 42 lượt chạy tác tử trong ba đợt để xây dựng một ứng dụng quản lý công việc. Mỗi thời điểm có tối đa bốn đầu việc chạy đồng thời."
    ],
    metrics: [
      ["11","Tickets merged to staging","11","Đầu việc đã tích hợp"],
      ["50 min","Elapsed time","50 phút","Thời gian thực hiện"],
      ["US$20.01","Total model cost","20,01 USD","Tổng chi phí mô hình"]
    ],
    limit: [
      "A separate dashboard benchmark compared three model configurations across six runs. On that task, a lower-cost configuration passed all five acceptance checks.",
      "Một bài thử riêng về xây dựng bảng điều khiển so sánh ba cấu hình mô hình qua sáu lượt chạy. Ở tác vụ này, một cấu hình chi phí thấp hơn đạt cả năm tiêu chí nghiệm thu."
    ],
  },
  "fake-news": {
    title: [
      "Vietnamese Fake News Detection",
      "Phát hiện tin giả tiếng Việt"
    ],
    links: [
      ["paper","https://github.com/hoaianthai345/Detecting_Fake_News_in_Vietnamese_Media/blob/main/Detecting%20Fakenews.pdf"],
      ["repo","https://github.com/hoaianthai345/Detecting_Fake_News_in_Vietnamese_Media"]
    ],
    problem: [
      "Only about one in six posts in the ReINTEL dataset carries a misinformation label. A classifier can score well on accuracy while missing many of those posts.",
      "Trong bộ ReINTEL, cứ khoảng sáu bài đăng mới có một bài mang nhãn tin giả. Mô hình có thể đạt độ chính xác chung cao nhưng vẫn bỏ sót nhiều tin giả."
    ],
    context: [
      "A moderator needs to know how many misleading posts slip through and how often the model flags a genuine post for review.",
      "Người kiểm duyệt cần biết có bao nhiêu tin giả lọt qua và bao nhiêu tin thật bị gắn cờ nhầm."
    ],
    solution: [
      "The study compares ten model configurations on Vietnamese social posts. It counts both correct classifications and the share of false posts detected.",
      "Nghiên cứu so sánh mười cấu hình mô hình trên các bài đăng tiếng Việt. Hai tiêu chí chính là tỷ lệ phân loại đúng và tỷ lệ phát hiện bài có nhãn tin giả."
    ],
    flow: [
      ["Set aside unseen posts","Of 9,713 posts, 8,741 went into training. Two separate sets of 486 posts each served for validation and final testing.","Tách dữ liệu kiểm thử","Trong 9.713 bài đăng, 8.741 bài dùng để huấn luyện. Hai tập riêng biệt, mỗi tập 486 bài, dùng để hiệu chỉnh và kiểm thử lần cuối."],
      ["Count both kinds of error","The test set contained 404 genuine posts and 82 false ones. The evaluation tracked missed misinformation separately from false alarms.","Đếm riêng hai loại lỗi","Tập kiểm thử gồm 404 tin thật và 82 tin giả. Phép đánh giá tách riêng số tin giả bị bỏ sót và số tin thật bị gắn cờ nhầm."]
    ],
    tech: [
      ["Training versus prompting","The benchmark paired BiLSTM with three word representations and tested Qwen, Llama and DeepSeek with classification prompts.","Huấn luyện và dùng câu lệnh","Thử nghiệm kết hợp BiLSTM với ba cách biểu diễn từ và dùng câu lệnh để yêu cầu Qwen, Llama và DeepSeek phân loại bài đăng."],
      ["Fine-tuning PhoBERT","With its encoder frozen, PhoBERT labelled every test post as genuine. At the same decision threshold of 0.5, fine-tuning cut the number of missed false posts from 82 to 16.","Tinh chỉnh PhoBERT","Khi giữ nguyên trọng số bộ mã hóa, PhoBERT xếp toàn bộ bài kiểm thử vào nhóm tin thật. Với cùng ngưỡng quyết định 0,5, việc tinh chỉnh giúp giảm số tin giả bị bỏ sót từ 82 xuống 16."]
    ],
    impact: [
      "Fine-tuned PhoBERT classified 96.3% of 486 test posts correctly. It caught 66 of the 82 posts labelled as false, a recall of 80.5%.",
      "PhoBERT sau tinh chỉnh phân loại đúng 96,3% trong 486 bài kiểm thử. Mô hình nhận diện được 66 trong số 82 bài có nhãn tin giả, đạt tỷ lệ phát hiện 80,5%."
    ],
    metrics: [
      ["97.1%","Of the 68 posts flagged by fine-tuned PhoBERT, 66 were labelled false in ReINTEL","97,1%","Trong 68 bài PhoBERT gắn cờ sau tinh chỉnh, 66 bài có nhãn tin giả trong ReINTEL"]
    ],
    limit: [
      "A single test set leaves open how well the model would recognise new forms of misinformation as they emerge.",
      "Cần kiểm thử thêm trên dữ liệu mới để biết mô hình nhận diện các dạng tin giả mới xuất hiện tốt đến đâu."
    ],
  },
  "ultrasound": {
    title: [
      "Breast Cancer Ultrasound CAD",
      "Phân tích ảnh siêu âm vú"
    ],
    metric: [
      "780",
      "Breast ultrasound images in the BUSI dataset",
      "Ảnh siêu âm vú trong bộ dữ liệu BUSI"
    ],
    links: [
      ["dataset","https://www.kaggle.com/datasets/aryashah2k/breast-ultrasound-images-dataset"]
    ],
    problem: [
      "An error in outlining a lesion can affect the next step of image classification. Does learning both tasks together improve classification on the same dataset?",
      "Sai số khi khoanh vùng tổn thương có thể ảnh hưởng đến bước phân loại ảnh. Việc học đồng thời hai nhiệm vụ có cải thiện kết quả trên cùng bộ dữ liệu không?"
    ],
    context: [
      "A precise outline and a correct image label answer different questions. One marks where a lesion appears, while the other describes what the whole image shows.",
      "Đường viền cho biết tổn thương nằm ở đâu. Nhãn phân loại cho biết toàn bộ ảnh thuộc nhóm nào."
    ],
    solution: [
      "The study compares a two-stage approach that outlines lesions before classifying images with a model that learns both tasks at once.",
      "Nghiên cứu so sánh quy trình khoanh vùng rồi phân loại ảnh với mô hình học đồng thời cả hai nhiệm vụ."
    ],
    flow: [
      ["Pair images with masks","The BUSI dataset contains 780 images from 600 women. A mask marks the region to outline in each image.","Ghép ảnh với mặt nạ","Bộ BUSI gồm 780 ảnh siêu âm của 600 phụ nữ. Mỗi ảnh đi kèm một mặt nạ đánh dấu vùng cần khoanh."],
      ["Check the image label","The classification test compares each prediction with one of three reference labels — normal, benign or malignant.","Đối chiếu nhãn ảnh","Phép kiểm thử đối chiếu dự đoán với một trong ba nhãn tham chiếu gồm bình thường, lành tính và ác tính."]
    ],
    tech: [
      ["Shared image features","An EfficientNet-B4 encoder extracts visual features for U-Net. In the joint model, both the lesion outline and the image label guide what the network learns.","Dùng chung đặc trưng ảnh","Bộ mã hóa EfficientNet-B4 trích xuất đặc trưng ảnh cho U-Net. Trong mô hình đa nhiệm, cả đường viền tổn thương và nhãn ảnh đều góp phần điều chỉnh quá trình học."],
      ["Component tests","The experiments compared model variants with and without deformable convolutions and capsule networks to isolate what each component contributed.","Kiểm tra từng thành phần","Nghiên cứu lần lượt thử các cấu hình có và không có lớp tích chập biến dạng và mạng capsule để đánh giá đóng góp của từng thành phần."]
    ],
    impact: [
      "In the BUSI experiment, the joint model achieved 85.26% classification accuracy compared with 62.05% for the two-stage approach. These figures describe a research dataset only.",
      "Trong thử nghiệm trên bộ BUSI, mô hình đa nhiệm đạt độ chính xác phân loại 85,26% so với 62,05% của quy trình hai giai đoạn. Các số liệu chỉ phản ánh kết quả trên bộ dữ liệu nghiên cứu."
    ],
    metrics: [
      ["+23.21","Percentage points in classification accuracy for joint training over the two-stage model on BUSI","+23,21","Điểm phần trăm chênh lệch về độ chính xác phân loại giữa mô hình đa nhiệm và mô hình hai giai đoạn trên BUSI"]
    ],
    limit: [
      "Classification accuracy measures how often the image label is correct. Assessing the outline itself requires a separate comparison with the reference mask.",
      "Độ chính xác phân loại đo tỷ lệ ảnh được gán đúng nhãn. Để đánh giá chất lượng đường viền, cần so sánh riêng vùng dự đoán với mặt nạ tham chiếu."
    ],
  },
  "recycling": {
    title: [
      "Smart Recycling for Smart Youth",
      "Máy tái chế thông minh"
    ],
    metric: [
      "389",
      "Valid responses from 503 survey submissions",
      "Phiếu hợp lệ trong 503 phản hồi khảo sát"
    ],
    links: [
      ["study","https://truongminhdatportfolio.io.vn/research-recycling.html"]
    ],
    problem: [
      "A recycling kiosk can sort a bottle correctly and still go unused. Which qualities of an AI kiosk make students more willing to try it?",
      "Máy có thể phân loại chai chính xác mà vẫn ít người dùng. Yếu tố nào khiến sinh viên sẵn sàng thử máy tái chế tích hợp AI?"
    ],
    context: [
      "A campus deciding what to improve could invest in sorting features, a more enjoyable experience or clearer privacy protections. Which of those choices matters most to potential users?",
      "Trường đại học có thể cải thiện chức năng phân loại, làm cho trải nghiệm thú vị hơn hoặc giải thích rõ cách bảo vệ dữ liệu. Người dùng tiềm năng coi trọng điều gì nhất?"
    ],
    solution: [
      "The survey examined functionality, enjoyment, privacy and security, assurance and personalisation. It measured how each quality related to students’ trust in AI.",
      "Khảo sát sinh viên xem xét năm nhóm đặc tính của máy tái chế, gồm chức năng, mức độ thú vị, quyền riêng tư và bảo mật, cảm giác an tâm và khả năng cá nhân hóa."
    ],
    flow: [
      ["Screen the survey","The online questionnaire collected 503 responses. The analysis retained 389 valid submissions and covered 35 observed variables.","Sàng lọc phản hồi","Khảo sát trực tuyến thu về 503 phản hồi. Phân tích sử dụng 389 phiếu hợp lệ với 35 biến quan sát."],
      ["Follow the decision","The study traced how trust related to willingness to use the kiosk, then examined whether that willingness also aligned with everyday environmental habits.","Tìm hiểu quyết định sử dụng","Nghiên cứu xem xét mối liên hệ giữa niềm tin và ý định sử dụng máy, sau đó kiểm tra xem ý định này có đi cùng thói quen sống xanh hằng ngày hay không."]
    ],
    tech: [
      ["Questionnaire reliability","After data cleaning in SPSS, the analysis checked whether questions about each concept gave consistent answers. Cronbach’s alpha ranged from 0.767 to 0.910.","Độ tin cậy của thang đo","Sau khi làm sạch dữ liệu bằng SPSS, nghiên cứu kiểm tra tính nhất quán của các câu hỏi cùng đo một khái niệm. Hệ số Cronbach’s alpha dao động từ 0,767 đến 0,910."],
      ["Testing the relationships","A PLS-SEM model in SmartPLS 4 estimated the links between kiosk features, trust and willingness. Resampling the data 5,000 times helped assess the stability of those estimates.","Kiểm định các mối liên hệ","Mô hình PLS-SEM trên SmartPLS 4 ước lượng quan hệ giữa đặc tính của máy, niềm tin và ý định sử dụng. Phương pháp bootstrap với 5.000 lần lấy mẫu lại giúp kiểm tra độ ổn định của các ước lượng."]
    ],
    impact: [
      "Privacy and security had the strongest link to trust. Together, the five qualities explained 54.3% of the variation in trust scores among respondents.",
      "Quyền riêng tư và bảo mật có liên hệ mạnh nhất với niềm tin. Năm nhóm đặc tính giải thích được 54,3% sự khác biệt về điểm tin tưởng giữa người trả lời."
    ],
    metrics: [
      ["48.7%","Of the variation in willingness to use the kiosk explained by trust in AI","48,7%","Mức biến thiên về ý định sử dụng máy mà niềm tin vào AI giải thích được"]
    ],
    limit: [
      "The survey measured stated willingness. Measuring repeat use would require observing how often people return to a working kiosk.",
      "Khảo sát đo ý định do người tham gia tự báo cáo. Muốn biết họ có sử dụng thường xuyên hay không, cần theo dõi lượt quay lại tại máy đang hoạt động."
    ],
  },
  "rice": {
    title: [
      "Rice prices under saltwater intrusion",
      "Giá gạo và xâm nhập mặn"
    ],
    metric: [
      "9",
      "Months of forecasts checked against market prices in 2025",
      "Tháng đối chiếu dự báo với giá thị trường năm 2025"
    ],
    links: [
      ["study","https://truongminhdatportfolio.io.vn/research-sarimax.html"]
    ],
    problem: [
      "Rice prices move with harvest cycles. Changes in rainfall and saltwater intrusion make it harder to tell a seasonal shift from a change in supply.",
      "Giá gạo biến động theo mùa vụ. Khi lượng mưa và độ mặn thay đổi, việc phân biệt biến động theo mùa với thay đổi nguồn cung trở nên khó hơn."
    ],
    context: [
      "A trader deciding whether to store grain or sell it now needs an estimate for the next month or two. The study asks whether conditions in the fields can improve that short-term forecast.",
      "Khi cân nhắc bán ngay hay lưu kho, thương lái cần ước tính giá trong một đến hai tháng tới. Nghiên cứu xem xét liệu điều kiện canh tác có giúp dự báo giá trong khoảng thời gian này hay không."
    ],
    solution: [
      "The study matches weekly long-grain rice prices in the Mekong Delta with salinity, rainfall, planted area, yield and production data.",
      "Nghiên cứu ghép giá gạo hạt dài hằng tuần ở Đồng bằng sông Cửu Long với số liệu độ mặn, lượng mưa, diện tích gieo trồng, năng suất và sản lượng."
    ],
    flow: [
      ["Align the calendars","Weekly salinity bulletins, NASA rainfall estimates and Vietnam Food Association prices went onto a common timeline. The analysis excluded observations with missing values.","Đồng bộ mốc thời gian","Bản tin độ mặn hằng tuần, ước tính lượng mưa của NASA và giá gạo từ Hiệp hội Lương thực Việt Nam được ghép theo tuần. Các quan sát thiếu dữ liệu được loại khỏi phân tích."],
      ["Check against market prices","The analysis set aside nine months of prices before fitting the model. Comparing each forecast with the corresponding market price gave errors in both đồng per kilogram and percentage terms.","Đối chiếu giá thị trường","Nghiên cứu dành riêng chín tháng dữ liệu giá trước khi ước lượng mô hình. Mỗi dự báo được đối chiếu với giá thực tế cùng kỳ để tính sai số theo đồng/kg và theo phần trăm."]
    ],
    tech: [
      ["Crop cycles and price history","Sine and cosine terms captured recurring crop cycles. Correlations between weekly price changes and earlier weeks narrowed the choice to three SARIMAX models.","Mùa vụ và lịch sử giá","Các hàm sin và cos mô tả chu kỳ mùa vụ. Tương quan giữa biến động giá từng tuần với các tuần trước giúp thu hẹp lựa chọn còn ba mô hình SARIMAX."],
      ["Model selection","SARIMAX (4, 1, 0) had the lowest AIC and BIC, two criteria that account for model complexity. A further test found no significant correlation left between errors over time.","Chọn mô hình","SARIMAX (4, 1, 0) có AIC và BIC thấp nhất khi xét cả độ phù hợp và độ phức tạp. Kiểm định tiếp theo không phát hiện tự tương quan có ý nghĩa thống kê trong phần dư."]
    ],
    impact: [
      "From January through September 2025, the mean absolute forecast error was 210 VND per kilogram. The model tended to smooth out sharp price swings.",
      "Từ tháng 1 đến tháng 9 năm 2025, sai số tuyệt đối trung bình của dự báo là 210 đồng/kg. Mô hình thường đánh giá thấp biên độ của các đợt biến động mạnh."
    ],
    metrics: [
      ["2.95%","Mean absolute percentage error for weekly rice prices from January to September 2025","2,95%","Sai số phần trăm tuyệt đối trung bình của giá gạo theo tuần từ tháng 1 đến tháng 9 năm 2025"]
    ],
    limit: [
      "The test ends in September 2025. Forecasts for the final quarter fall outside the period used to measure error.",
      "Kỳ kiểm thử kết thúc vào tháng 9 năm 2025. Dự báo cho quý cuối năm nằm ngoài giai đoạn dùng để tính sai số."
    ],
  },
  "vaccination": {
    title: [
      "Health insurance and flu vaccination",
      "Bảo hiểm y tế và tiêm phòng cúm"
    ],
    metric: [
      "864,715",
      "US survey records analysed",
      "Bản ghi khảo sát tại Hoa Kỳ được phân tích"
    ],
    links: [
      ["study","https://truongminhdatportfolio.io.vn/research-health.html"]
    ],
    problem: [
      "Adults with and without health insurance can also differ in age, education and income. A direct comparison of flu vaccination rates misses those differences.",
      "Người có và không có bảo hiểm y tế còn có thể khác nhau về tuổi, học vấn và thu nhập. So sánh trực tiếp tỷ lệ tiêm phòng cúm dễ bỏ qua những khác biệt này."
    ],
    context: [
      "Someone with a regular doctor may hear about a flu shot during a checkup. Someone who skips a visit because of cost may miss that opportunity. The study examines both routes to care.",
      "Người có bác sĩ theo dõi có thể được nhắc tiêm cúm khi khám định kỳ. Người bỏ khám vì chi phí có thể bỏ lỡ dịp đó. Nghiên cứu xem xét cả hai khía cạnh này."
    ],
    solution: [
      "The study compares self-reported flu vaccination and access to care among insured and uninsured adults in the US.",
      "Nghiên cứu so sánh tình trạng tiêm phòng cúm và khả năng tiếp cận dịch vụ y tế do người trưởng thành có và không có bảo hiểm tại Hoa Kỳ tự báo cáo."
    ],
    flow: [
      ["Prepare the survey records","The analysis used 864,715 observations from the CDC’s annual BRFSS telephone survey. Stata excluded missing, uncertain and declined answers before coding insurance and vaccination status.","Chuẩn bị dữ liệu khảo sát","Phân tích sử dụng 864.715 quan sát từ khảo sát qua điện thoại BRFSS hằng năm của CDC Hoa Kỳ. Dữ liệu được xử lý bằng Stata để loại các mục bỏ trống, không rõ hoặc từ chối trả lời trước khi mã hóa tình trạng bảo hiểm và tiêm chủng."],
      ["Separate access from cost","Having a personal doctor and attending regular checkups represented access to care. Skipping care because of cost captured the financial barrier.","Tách khả năng tiếp cận và chi phí","Việc có bác sĩ theo dõi và đi khám định kỳ phản ánh khả năng tiếp cận dịch vụ y tế. Việc bỏ khám vì chi phí phản ánh rào cản tài chính."]
    ],
    tech: [
      ["Adjusted comparison","A Probit model estimated the association between coverage and reported vaccination while accounting for age, gender, education and income.","So sánh có điều chỉnh","Hồi quy Probit ước lượng mối liên hệ giữa bảo hiểm và việc người tham gia cho biết đã tiêm phòng, có tính đến tuổi, giới tính, học vấn và thu nhập."],
      ["Additional checks","Separate models examined access and cost. An additional IV Probit model used labour force participation as an instrument to investigate possible selection into insurance coverage.","Kiểm tra bổ sung","Các mô hình riêng xem xét khả năng tiếp cận và chi phí. Mô hình Probit biến công cụ dùng tình trạng tham gia lực lượng lao động để kiểm tra khả năng có sai lệch do việc lựa chọn tham gia bảo hiểm."]
    ],
    impact: [
      "Insured respondents more often reported a flu shot and regular checkups. The survey shows an association and cannot establish that insurance caused the difference.",
      "Người có bảo hiểm cho biết họ tiêm phòng cúm và khám định kỳ thường xuyên hơn. Khảo sát ghi nhận mối liên hệ nhưng chưa thể kết luận bảo hiểm là nguyên nhân gây ra khác biệt."
    ],
    metrics: [
      ["0.746","Adjusted Probit coefficient for insurance coverage, with a 95% confidence interval of 0.731 to 0.761","0,746","Hệ số Probit đã điều chỉnh của biến bảo hiểm, với khoảng tin cậy 95% từ 0,731 đến 0,761"]
    ],
    limit: [
      "The coefficient describes a shift on the model’s internal scale. Estimating the difference in vaccination rates in percentage points requires a separate calculation.",
      "Hệ số thể hiện mức thay đổi trên thang đo của mô hình. Để quy đổi sang chênh lệch tỷ lệ tiêm chủng theo điểm phần trăm, cần tính thêm hiệu ứng biên."
    ],
  },
  "pressure": {
    title: [
      "Financial pressure and academic performance",
      "Áp lực tài chính và kết quả học tập"
    ],
    metric: [
      "410",
      "Valid responses from university students in Ho Chi Minh City",
      "Phiếu hợp lệ từ sinh viên tại TP.HCM"
    ],
    links: [
      ["study","https://truongminhdatportfolio.io.vn/research-cobrp.html"]
    ],
    problem: [
      "Financial pressure can show up in students’ sleep, concentration and social lives. Which of these changes is most closely linked to academic performance?",
      "Áp lực tài chính có thể ảnh hưởng đến giấc ngủ, khả năng tập trung và đời sống xã hội của sinh viên. Khía cạnh nào liên hệ chặt nhất với kết quả học tập?"
    ],
    context: [
      "A student trying to cover tuition might cut back on activities with classmates or lose sleep over the next payment. Each could affect study habits in a different way.",
      "Để xoay xở học phí, sinh viên có thể bớt tham gia hoạt động cùng bạn bè hoặc mất ngủ vì lo kỳ đóng tiền tiếp theo. Mỗi thay đổi có thể ảnh hưởng đến việc học theo một cách khác nhau."
    ],
    solution: [
      "An online survey in September and October 2024 asked university students in Ho Chi Minh City about spending, study habits and academic results.",
      "Khảo sát trực tuyến trong tháng 9 và tháng 10 năm 2024 hỏi sinh viên tại TP.HCM về chi tiêu, thói quen học tập và kết quả học tập."
    ],
    flow: [
      ["Build the questionnaire","A group discussion helped refine the survey questions. The APR Financial Stress Scale provided a way to measure money worries consistently across respondents.","Xây dựng bảng hỏi","Thảo luận nhóm giúp điều chỉnh câu hỏi khảo sát. Thang đo áp lực tài chính APR giúp đo mức độ lo lắng về tiền bạc theo cùng một cách giữa các sinh viên."],
      ["Compare coping strategies","Among 410 valid responses, 78.29% reported planning and tracking spending. Another common response was to seek support or scholarships.","So sánh cách ứng phó","Trong 410 phiếu hợp lệ, 78,29% sinh viên cho biết họ lập kế hoạch và theo dõi chi tiêu. Tìm kiếm hỗ trợ hoặc học bổng cũng là một cách ứng phó phổ biến."]
    ],
    tech: [
      ["Check the measures","The analysis in R and SPSS tested whether questions within a scale gave consistent answers and whether different scales captured distinct experiences.","Kiểm tra thang đo","Phân tích bằng R và SPSS kiểm tra tính nhất quán của các câu hỏi trong từng thang đo và khả năng phân biệt các khía cạnh trải nghiệm giữa các thang đo."],
      ["Compare three pathways","The PLS-SEM model estimated a direct link between financial pressure and academic performance alongside three indirect links through psychological, physical and social factors.","So sánh ba hướng tác động","Mô hình PLS-SEM ước lượng mối liên hệ trực tiếp giữa áp lực tài chính và kết quả học tập cùng ba mối liên hệ gián tiếp qua tâm lý, thể chất và đời sống xã hội."]
    ],
    impact: [
      "Social participation and support showed the strongest link to academic performance among the three pathways. The results reflect the students who chose to respond.",
      "Trong ba hướng phân tích, việc tham gia hoạt động xã hội và sự hỗ trợ từ người xung quanh có liên hệ mạnh nhất với kết quả học tập. Kết quả phản ánh trải nghiệm của nhóm sinh viên tự nguyện trả lời."
    ],
    metrics: [
      ["55.61%","Of the 410 students surveyed sought support or scholarships to cope with financial pressure","55,61%","Trong 410 sinh viên được khảo sát đã tìm kiếm hỗ trợ hoặc học bổng để giảm áp lực tài chính"]
    ],
    limit: [
      "The survey measured financial pressure and academic performance at the same time, so it cannot show which changed first.",
      "Khảo sát ghi nhận áp lực tài chính và kết quả học tập tại cùng một thời điểm nên chưa thể xác định yếu tố nào thay đổi trước."
    ],
  },
};
