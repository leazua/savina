<p align="center">
  <a href="https://savina-ai.vercel.app/vi/"><img src="../dist/assets/projects/quan-savina-website.webp" width="100%" alt="SAVINA bên cạnh hố đen trong cảnh mở đầu"></a>
</p>

<p align="center">
  <a href="https://savina-ai.vercel.app/vi/"><strong>Mở website ↗</strong></a> &nbsp; · &nbsp; <a href="https://savina-ai.vercel.app/vi/#projects"><strong>Dự án</strong></a> &nbsp; · &nbsp; <a href="https://savina-ai.vercel.app/vi/#team"><strong>Thành viên</strong></a> &nbsp; · &nbsp; <a href="../README.md"><strong>English</strong></a>
</p>

**SAVINA** là nhóm năm thành viên phát triển phần mềm AI tại Việt Nam. Kho mã này chứa website giới thiệu nhóm bằng tiếng Việt và tiếng Anh. Bạn có thể cuộn từ quỹ đạo Trái Đất vào một phòng họp tại TP.HCM hoặc [mở thẳng danh sách dự án](https://savina-ai.vercel.app/vi/#projects).

## Từ quỹ đạo đến văn phòng

<p align="center">
  <a href="https://savina-ai.vercel.app/vi/#about"><img width="32%" src="../dist/assets/landmark.webp" alt="Landmark 81 về đêm"></a>
  <a href="https://savina-ai.vercel.app/vi/#story"><img width="32%" src="../dist/assets/meeting.webp" alt="Trao đổi trong phòng họp"></a>
  <a href="https://savina-ai.vercel.app/vi/#software"><img width="32%" src="../dist/assets/software.webp" alt="Biểu đồ dự báo năng lượng tương tác"></a>
</p>

Cuộn ngược để quay lại bất kỳ cảnh nào trên đường bay. Camera chậm lại khi buồng lái xuất hiện và khi tiến gần Trái Đất. Đến bàn làm việc, thử rê chuột trên biểu đồ năng lượng. Cùng một điểm dữ liệu sẽ sáng lên trên màn hình laptop, hình chiếu bên cạnh và cả phần phản chiếu trên bàn phím.

- [**Đường bay**](../dist/pace.js) dùng quãng đường cuộn để đồng bộ chuyển động của camera với nội dung trên màn hình.
- [**Các cảnh WebGL**](../dist/space.js) được chuẩn bị lần lượt. Chọn **Giảm chuyển động** trong menu để xem ảnh tĩnh.
- [**Trang dự án**](../dist/showcase.js) chỉ tải trình phát video khi người xem bấm phát.

## Dự án tiêu biểu

Mỗi dự án có bốn phần **Vấn đề**, **Giải pháp**, **Công nghệ** và **Kết quả**. Trong [hồ sơ thành viên](https://savina-ai.vercel.app/vi/#team) còn có sáu bài nghiên cứu.

| Dự án | Chức năng |
| :--- | :--- |
| [**Estagent**](https://savina-ai.vercel.app/vi/projects/estagent) | Đi theo sơ đồ căn hộ qua ảnh toàn cảnh và hỏi trợ lý về lối đi giữa các phòng. |
| [**Sundew**](https://savina-ai.vercel.app/vi/projects/sundew) | Đối chiếu yêu cầu chuyển tiền với đoạn hội thoại gốc trong cuộc gọi nghi lừa đảo. |
| [**MeetMate**](https://savina-ai.vercel.app/vi/projects/meetmate) | Phân biệt lời đề xuất với việc đã chốt trước khi gửi biên bản họp. |
| [**PILLARS**](https://savina-ai.vercel.app/vi/projects/pillars) | Xem cảnh báo từ vòng tay khi người mắc Parkinson có dấu hiệu té ngã hoặc đột ngột khựng bước. |
| [**SAVINA**](https://savina-ai.vercel.app/vi/projects/savina) | Ghép thực phẩm cứu trợ với nhu cầu từng hộ và ưu tiên giao hàng dễ hỏng. |
| [**GreenFlow**](https://savina-ai.vercel.app/vi/projects/greenflow) | Thử lịch làm mát trên mô hình tòa nhà trước khi áp dụng cho các phòng đang sử dụng. |
| [**MINUTE**](https://savina-ai.vercel.app/vi/projects/minute) | Từ câu trả lời, mở đúng đoạn ghi âm trong buổi học hoặc cuộc họp. |
| [**ATOMS**](https://savina-ai.vercel.app/vi/projects/atoms) | Dựng quy trình nghiệp vụ ngân hàng từ video màn hình và chọn bước cần phê duyệt. |
| [**S.C.E.N.T.**](https://savina-ai.vercel.app/vi/projects/scent) | Mô tả mùi hương và thử những chai nước hoa được gợi ý ngay trên kệ thông minh. |
| [**Software Factory**](https://savina-ai.vercel.app/vi/projects/software-factory) | Theo dõi một yêu cầu tính năng từ bản mẫu đến GitHub Issues, kiểm thử và môi trường staging. |

## Bản quyền và quyền sử dụng

**© 2026 SAVINA và các tác giả tương ứng. Bảo lưu mọi quyền.** Trước khi sử dụng lại mã nguồn, thiết kế hoặc nội dung gốc của website, bạn cần được đồng ý bằng văn bản. Khi [gửi email xin phép](mailto:quanh4722@gmail.com?subject=SAVINA%20reuse%20request), hãy đính kèm đường dẫn đến nội dung và mô tả mục đích sử dụng.

Xem [điều khoản đầy đủ](../LICENSE) và [nguồn tài nguyên của bên thứ ba](../THIRD_PARTY_NOTICES.md). Thư viện, phông chữ, dữ liệu bản đồ và các tài nguyên của bên thứ ba vẫn tuân theo điều khoản riêng.

## Chạy trên máy

Dùng Node.js 22 trở lên và pnpm.

```sh
git clone https://github.com/leazua/savina.git
cd savina
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm start
```

Mở [trang xem thử](http://127.0.0.1:4196/). Máy chủ dùng các mô-đun có sẵn trong Node.js. Three.js và phông chữ Inter đã có trong kho mã. Các video và slide lưu trên dịch vụ bên ngoài cần kết nối Internet.

## Chỉnh sửa website

| Nội dung | Tệp cần xem |
| :--- | :--- |
| Cấu trúc trang và điều hướng | [index.html](../dist/index.html) · [main.js](../dist/main.js) |
| Nội dung, số liệu và video dự án | [cases.js](../dist/cases.js) · [showcase.js](../dist/showcase.js) |
| Hồ sơ thành viên, giải thưởng và danh sách dự án | [people.js](../dist/people.js) · [catalog.js](../dist/catalog.js) · [gallery.js](../dist/gallery.js) |
| Tốc độ bay và hiệu ứng cuộn | [pace.js](../dist/pace.js) · [journey.js](../dist/journey.js) · [scroll.js](../dist/scroll.js) |

Sửa [mã nguồn](../dist/) rồi chạy lại `pnpm build` để xem thay đổi. Sau mỗi lần đẩy lên nhánh `main`, [Vercel](../vercel.json) tự động chạy [quy trình đóng gói](../scripts/build.mjs) và xuất 34 trang HTML tĩnh trong `public/`. Ảnh và video được giữ nguyên. Mỗi dự án có URL riêng cho tiếng Anh và tiếng Việt, [thông tin chia sẻ](../scripts/seo.mjs) và [sơ đồ trang](https://savina-ai.vercel.app/sitemap.xml).

[Hướng dẫn chỉnh cảnh](./guide.md) · [Nguồn tài nguyên và giấy phép](./guide.md#scene-credits-and-licenses) · [Cách tính số liệu của nhóm](./guide.md#how-the-team-totals-are-counted)
