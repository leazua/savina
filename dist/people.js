const skills = [
  {
    title:['AI agents & retrieval','AI agent và truy xuất'],
    copy:['We connect language models to private knowledge and software tools. Retrieval-augmented generation (RAG) grounds responses in source documents and keeps access rules in place.',
    'Nhóm kết nối mô hình ngôn ngữ với dữ liệu nội bộ và các công cụ sẵn có. Kỹ thuật RAG giúp câu trả lời bám sát tài liệu nguồn và tuân thủ quyền truy cập.'],
    stack:'LangGraph · LangChain · PostgreSQL · pgvector'
  },
  {
    title:['Vision & machine learning','Thị giác máy tính và học máy'],
    copy:['We train and evaluate models that recognise objects, classify text and forecast demand. We test them on unseen data to see where they make mistakes.',
    'Nhóm huấn luyện và đánh giá mô hình nhận diện vật thể, phân loại văn bản và dự báo nhu cầu. Kiểm thử trên dữ liệu mới giúp xác định các trường hợp mô hình còn sai.'],
    stack:'Python · PyTorch · OpenCV · Transformers'
  },
  {
    title:['Software & infrastructure','Phần mềm và hạ tầng'],
    copy:['We build web applications, streaming APIs and the services that run AI models. We tune inference speed and memory use for the hardware available.',
    'Nhóm phát triển ứng dụng web, API truyền dữ liệu theo thời gian thực và dịch vụ chạy mô hình AI. Tốc độ xử lý và bộ nhớ được tối ưu theo hạ tầng sẵn có.'],
    stack:'React · FastAPI · Docker · ONNX · TensorRT'
  },
  {
    title:['Product & business analysis','Sản phẩm và phân tích nghiệp vụ'],
    copy:['We interview users, map how the work gets done and define what a good result looks like. We turn those findings into requirements, prototypes and acceptance tests.',
    'Nhóm phỏng vấn người dùng, phân tích quy trình và thống nhất tiêu chí thành công. Từ đó, chúng tôi viết yêu cầu, xây dựng bản thử nghiệm và kiểm thử nghiệm thu.'],
    stack:['User research · Process mapping · Prototyping · UAT','Nghiên cứu người dùng · Mô hình hóa quy trình · UAT']
  }
];
export const team = [
  {
    id:'quan', name:'Hoàng Minh Quân', role:['Product/Project Coordinator - UIX','Điều phối sản phẩm và dự án - UIX'],
    shortRole:['Product Coordinator','Điều phối sản phẩm']
  },
  {
    id:'phuoc', name:'Đặng Như Phước', role:['Full-stack & AI Engineer','Kỹ sư Full-stack & AI']
  },
  {
    id:'an', name:'Thái Hoài An', role:['Full-stack & AI Engineer','Kỹ sư Full-stack & AI']
  },
  {
    id:'phat', name:'Lê Trần Tấn Phát', role:['Full-stack & AI Engineer','Kỹ sư Full-stack & AI']
  },
  {
    id:'dat', name:'Trương Minh Đạt', role:['Finance/Business Analyst','Phân tích tài chính và nghiệp vụ']
  }
];

let follow=0;
export function stopFollowing(){
  if(follow)cancelAnimationFrame(follow);
  follow=0;
}
export function outline(lang, select){
  const local = value => Array.isArray(value) ? value[lang] : value;
  const target=document.getElementById('skills');
  let active=target.children.length
    ?[...target.children].findIndex(fold=>fold.firstElementChild.getAttribute('aria-expanded')==='true')
    :0;
  target.replaceChildren();
  skills.forEach((item,n)=>{
    const fold=document.createElement('section');
    fold.className='fold';
    const id='skills-'+n;
    // Start at the final height so early Back clicks land on the right section.
    fold.innerHTML=`<button type="button" id="${id}-title" aria-controls="${id}" aria-expanded="${n===active}">
        <small aria-hidden="true">${String(n+1).padStart(2,'0')}</small>
        <span>${local(item.title)}</span><i aria-hidden="true"></i>
      </button>
      <div id="${id}" class="description" role="region" aria-labelledby="${id}-title" inert>
        <div class="fold-clip"><div class="fold-layout">
          <div class="fold-copy"><p>${local(item.copy)}</p>
            <ul class="detail">${local(item.stack).split(' · ').map(name=>'<li>'+name+'</li>').join('')}</ul>
          </div>
          <div class="schematic"></div>
        </div></div>
      </div>`;
    target.append(fold);
    const button=fold.firstElementChild;
    button.onclick=()=>show(active===n?-1:n,true);
    button.onkeydown=e=>{
      const count=skills.length;
      const to={ArrowDown:(n+1)%count,ArrowUp:(n+count-1)%count,Home:0,End:count-1}[e.key];
      if(to===undefined)return;
      e.preventDefault();
      target.children[to].firstElementChild.focus();
    };
  });
  function show(n,clicked=false){
    stopFollowing();
    // As the previous row folds up, keep the new heading below the sticky nav.
    // Follow the actual row height and yield immediately to manual scrolling.
    const button=clicked&&target.children[n]?.firstElementChild;
    const above=button?[...target.children].slice(0,n).map(row=>row.lastElementChild):[];
    const heightAbove=()=>above.reduce((h,panel)=>h+panel.getBoundingClientRect().height,0);
    const height=heightAbove(),start=scrollY;
    const offset=button?button.getBoundingClientRect().top-height-parseFloat(getComputedStyle(button).scrollMarginTop):0;
    active=n;
    target.querySelector('#diagram')?.removeAttribute('id');
    [...target.children].forEach((fold,k)=>{
      const btn=fold.firstElementChild,visible=n===k;
      btn.setAttribute('aria-expanded',visible);
      fold.lastElementChild.inert=!visible;
      if(visible)fold.querySelector('.schematic').id='diagram';
    });
    select(n);
    if(offset<0){
      let last=start;
      function keepVisible(){
        if(!button.isConnected||Math.abs(scrollY-last)>1)return;
        const remaining=height?heightAbove()/height:0;
        scrollTo(0,start+offset*(1-remaining));
        last=scrollY;
        if(remaining>0)follow=requestAnimationFrame(keepVisible);
      }
      keepVisible();
    }
  }
  show(active);
}
