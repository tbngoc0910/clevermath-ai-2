
import { Question, Option } from '../types';

export function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

const generateOptions = (correctVal: number): Option[] => {
  const options: Option[] = [];
  options.push({ id: `opt_c_${Math.random()}`, text: correctVal.toString(), isCorrect: true });
  while (options.length < 4) {
    const offset = Math.floor(Math.random() * 4) + 1;
    const sign = Math.random() > 0.5 ? 1 : -1;
    let wrongVal = correctVal + (offset * sign);
    if (wrongVal < 0) wrongVal = correctVal + offset + 1;
    if (wrongVal !== correctVal && !options.find(o => o.text === wrongVal.toString())) {
      options.push({ id: `opt_w_${options.length}_${Math.random()}`, text: wrongVal.toString(), isCorrect: false });
    }
  }
  return shuffleArray(options);
};

export const generateExercise1 = (groupId: number, op: 'multiply' | 'divide'): Question[] => {
  const questions: Question[] = [];
  
  if (op === 'multiply') {
    const addConfigs: Record<number, {base: number, needed: number}> = {
      1: { base: 9, needed: 1 },
      2: { base: 8, needed: 2 },
      3: { base: 7, needed: 3 },
      4: { base: 6, needed: 4 }, 
      5: { base: 4, needed: 6 }  
    };

    let range: number[] = [];
    const config = addConfigs[groupId];

    if (groupId === 1) {
      range = shuffleArray([2, 3, 4, 5, 6, 7, 8, 9, 2, 3]);
    } else if (groupId === 2) {
      range = shuffleArray([3, 4, 5, 6, 7, 8, 9, 3, 4, 5]);
    } else if (groupId === 3) {
      // Thay 7 + 2 bằng 7 + 9. Range gốc [2,3,4,5,6,7,8,9,2,3] bỏ 2 thêm 9
      range = shuffleArray([3, 4, 5, 6, 7, 8, 9, 9, 4, 5]);
    } else if (groupId === 4) {
      const list = shuffleArray([{a: 6, b: 5}, {a: 6, b: 8}, {a: 6, b: 6}, {a: 6, b: 9}, {a: 6, b: 7}, {a: 5, b: 6}, {a: 5, b: 8}, {a: 5, b: 7}, {a: 5, b: 9}, {a: 6, b: 4}]);
      list.forEach((p, i) => {
        const needed = 10 - p.a;
        questions.push({ 
          id: `g4_ex1_${i}`, 
          text: `${p.a} + ${p.b} = ?`, 
          options: generateOptions(p.a + p.b), 
          hint: `Tách ${p.b} thành ${needed} và ${p.b - needed}. Ta có ${p.a} + ${needed} = 10, sau đó lấy 10 + ${p.b - needed} = ${p.a + p.b}.`, 
          exerciseType: 1 
        });
      });
      return questions;
    } else {
      const list = shuffleArray([{a: 4, b: 9}, {a: 4, b: 7}, {a: 4, b: 8}, {a: 3, b: 8}, {a: 3, b: 9}, {a: 2, b: 9}, {a: 4, b: 6}, {a: 3, b: 7}, {a: 4, b: 9}, {a: 2, b: 9}]);
      list.forEach((p, i) => {
        const needed = 10 - p.b; 
        questions.push({ 
          id: `g5_ex1_${i}`, 
          text: `${p.a} + ${p.b} = ?`, 
          options: generateOptions(p.a + p.b), 
          hint: `Mẹo: Con nên lấy số lớn cộng trước. ${p.b} + ${p.a} = ? Tách ${p.a} thành ${needed} và ${p.a - needed}. 10 + ${p.a - needed} = ${p.a + p.b}.`, 
          exerciseType: 1 
        });
      });
      return questions;
    }

    range.forEach((n, i) => {
      questions.push({ 
        id: `g${groupId}_ex1_${i}`, 
        text: `${config.base} + ${n} = ?`, 
        options: generateOptions(config.base + n), 
        hint: `${config.base} cộng mấy để bằng 10? À, ${config.base} + ${config.needed} = 10. Vậy ta tách ${n} thành ${config.needed} và ${n - config.needed}. Lấy 10 cộng ${n - config.needed} bằng ${config.base + n}.`, 
        exerciseType: 1 
      });
    });
  } else {
    const getSubHint = (a: number, b: number) => {
      const toTen = a - 10;
      const left = b - toTen;
      return `Bước 1: Trừ mấy để ${a} về 10? À, ${a} - ${toTen} = 10. Bước 2: Tách ${b} thành ${toTen} và ${left}. Lấy 10 trừ tiếp ${left} bằng ${a - b}.`;
    };

    let list: string[] = [];
    if (groupId === 1) list = ["11-2", "11-5", "11-9", "11-3", "11-6", "11-4", "11-7", "11-8", "11-6", "11-9"];
    else if (groupId === 2) list = ["12-4", "12-7", "12-3", "12-5", "12-9", "12-6", "12-8", "12-9", "12-4", "12-8"];
    else if (groupId === 3) list = ["13-4", "13-7", "13-8", "13-5", "13-9", "13-6", "13-8", "13-6", "13-4", "13-5"];
    else if (groupId === 4) list = ["14-5", "14-7", "14-9", "14-6", "14-8", "15-6", "15-8", "15-6", "15-7", "15-9"];
    else if (groupId === 5) list = ["17-8", "18-9", "17-9", "16-7", "16-9", "16-8", "17-9", "16-9", "18-9", "17-8"];

    list.forEach((exp, i) => {
      const [a, b] = exp.split('-').map(Number);
      questions.push({
        id: `sub_g${groupId}_ex1_${i}`,
        text: `${exp} = ?`,
        options: generateOptions(a - b),
        hint: getSubHint(a, b),
        exerciseType: 1
      });
    });
  }
  return questions;
};

export const generateExercise2 = (groupId: number, op: 'multiply' | 'divide'): Question[] => {
  const questions: Question[] = [];

  if (op === 'multiply') {
    const getAddMissingHint = (base: number, total: number) => {
      const needed = 10 - base;
      return `Muốn biết ${base} cộng mấy bằng ${total}, con hãy lấy ${total} trừ đi ${base}. Hoặc tính: ${base} cộng ${needed} là 10, 10 cộng thêm mấy nữa để bằng ${total}?`;
    };

    if (groupId === 4) {
      const data4 = shuffleArray([{t:"...+6=11",r:5},{t:"5+...=13",r:8},{t:"6+...=11",r:5},{t:"5+...=14",r:9},{t:"5+...=12",r:7},{t:"...+8=14",r:6},{t:"...+6=12",r:6},{t:"6+...=15",r:9},{t:"...+7=13",r:6},{t:"6+...=10",r:4}]);
      data4.forEach((d, i) => {
        const parts = d.t.split(/[+=]/);
        const known = parts[0] === '...' ? Number(parts[1]) : Number(parts[0]);
        questions.push({ id: `g4_ex2_${i}`, text: d.t, options: generateOptions(d.r), hint: getAddMissingHint(known, Number(parts[2])), exerciseType: 2 });
      });
    } else if (groupId === 5) {
      const data5 = shuffleArray([{t:"2+...=11",r:9},{t:"3+...=11",r:8},{t:"3+...=12",r:9},{t:"...+9=13",r:4},{t:"...+7=11",r:4},{t:"4+...=12",r:8},{t:"...+6=10",r:4},{t:"...+9=10",r:1},{t:"3+...=10",r:7},{t:"...+9=13",r:4}]);
      data5.forEach((d, i) => {
        const parts = d.t.split(/[+=]/);
        const known = parts[0] === '...' ? Number(parts[1]) : Number(parts[0]);
        questions.push({ id: `g5_ex2_${i}`, text: d.t, options: generateOptions(d.r), hint: getAddMissingHint(known, Number(parts[2])), exerciseType: 2 });
      });
    } else {
      const baseNum = groupId === 1 ? 9 : groupId === 2 ? 8 : 7;
      let range: number[] = [];
      if (groupId === 1) range = shuffleArray([2,3,4,5,6,7,8,9,5,6]);
      else if (groupId === 2) range = shuffleArray([3,4,5,6,7,8,9,3,4,5]);
      else range = shuffleArray([3,4,5,6,7,8,9,9,4,5]); // Nhóm 3: Bỏ 2 thêm 9
      
      range.forEach((n, i) => questions.push({ id: `ex2_g${groupId}_${i}`, text: `${baseNum} + ... = ${baseNum + n}`, options: generateOptions(n), hint: getAddMissingHint(baseNum, baseNum + n), exerciseType: 2 }));
    }
  } else {
    const getSubMissingHint = (total: number, result: number) => {
      return `Muốn tìm số trừ, con lấy số bị trừ (${total}) trừ đi hiệu (${result}). Phép tính: ${total} - ${result} = ?`;
    };

    let data: {t: string, r: number}[] = [];
    if (groupId === 1) data = [{t:"11-...=9",r:2},{t:"11-....=6",r:5},{t:"11-...=2",r:9},{t:"11-....=8",r:3},{t:"11-....=5",r:6},{t:"11-...=7",r:4},{t:"11-...=4",r:7},{t:"11-....=3",r:8},{t:"11-...=5",r:6},{t:"11-...=2",r:9}];
    else if (groupId === 2) data = [{t:"12-...=3",r:9},{t:"12-...=5",r:7},{t:"12-...=8",r:4},{t:"12-...=7",r:5},{t:"12-....=9",r:3},{t:"12-....=6",r:6},{t:"12-...=4",r:8},{t:"12-...=3",r:9},{t:"12-...=8",r:4},{t:"12-...=4",r:8}];
    else if (groupId === 3) data = [{t:"13-…=8",r:5},{t:"13-…=6",r:7},{t:"13-…=9",r:4},{t:"13-…=5",r:8},{t:"13-…=8",r:5},{t:"13-…=7",r:6},{t:"13-…=4",r:9},{t:"13-….=7",r:6},{t:"13-…=5",r:8},{t:"13-….=7",r:6}];
    else if (groupId === 4) data = [{t:"15-…=9",r:6},{t:"15-…=7",r:8},{t:"15-….=9",r:6},{t:"15-…=8",r:7},{t:"15-…=6",r:9},{t:"14-…=9",r:5},{t:"14-….=7",r:7},{t:"14-….=5",r:9},{t:"14-….=8",r:6},{t:"14-…=6",r:8}];
    else if (groupId === 5) data = [{t:"16-…=9",r:7},{t:"16- …=7",r:9},{t:"16-…=8",r:8},{t:"17-…=9",r:8},{t:"18-….=9",r:9},{t:"17-…=8",r:9},{t:"17-…=9",r:8},{t:"16- …=8",r:8},{t:"16-…=7",r:9},{t:"18-…=9",r:9}];
    
    data.forEach((d, i) => {
      const parts = d.t.split(/[-=]/);
      questions.push({ id: `sub_g${groupId}_ex2_${i}`, text: d.t, options: generateOptions(d.r), hint: getSubMissingHint(Number(parts[0]), Number(parts[2])), exerciseType: 2 });
    });
  }
  return questions;
};

export const generateExercise3 = (groupId: number, op: 'multiply' | 'divide'): Question[] => {
  const questions: Question[] = [];
  
  if (op === 'multiply') {
    const addTemplates = [
      (a: number, b: number) => `An có ${a} quả bóng, Bình có ${b} quả bóng. Hỏi cả hai bạn có bao nhiêu quả bóng?`,
      (a: number, b: number) => `Mẹ cho Lan ${a} chiếc nhãn vở và cho Mai ${b} chiếc nhãn vở. Hỏi lúc đầu mẹ có bao nhiêu chiếc nhãn vở?`,
      (a: number, b: number) => `Vườn nhà Hoa có ${a} cây ổi, vườn nhà Hồng có nhiều hơn vườn nhà Hoa ${b} cây ổi. Hỏi vườn nhà Hồng có bao nhiêu cây ổi?`,
      (a: number, b: number) => `Lớp học bơi của thầy Dũng có ${a} bạn nữ và ${b} bạn nam. Hỏi lớp học bơi của thầy Dũng có bao nhiêu bạn?`,
      (a: number, b: number) => `Trong tiết Mĩ Thuật, tổ Một vẽ được ${a} bức tranh, tổ Hai vẽ được ${b} bức tranh. Hỏi cả hai tổ vẽ được bao nhiêu bức tranh?`
    ];

    let dataPool: {a: number, b: number}[] = [];
    if (groupId === 1) dataPool = [{a:9,b:2},{a:9,b:3},{a:9,b:4},{a:9,b:5},{a:9,b:6},{a:9,b:7},{a:9,b:8},{a:9,b:9}];
    else if (groupId === 2) dataPool = [{a:8,b:3},{a:8,b:4},{a:8,b:5},{a:8,b:6},{a:8,b:7},{a:8,b:8},{a:8,b:9}];
    else if (groupId === 3) dataPool = [{a:7,b:4},{a:7,b:5},{a:7,b:6},{a:7,b:7},{a:7,b:8},{a:7,b:9}];
    else if (groupId === 4) dataPool = [{a:6,b:5},{a:6,b:6},{a:6,b:7},{a:6,b:8},{a:6,b:9},{a:5,b:6},{a:5,b:7},{a:5,b:8},{a:5,b:9}];
    else if (groupId === 5) dataPool = [{a:4,b:7},{a:4,b:8},{a:4,b:9},{a:3,b:8},{a:3,b:9},{a:2,b:9}];

    const shuffledData = shuffleArray(dataPool).slice(0, 5);
    const shuffledTemplates = shuffleArray([...Array(5).keys()]);

    shuffledTemplates.forEach((templateIdx, i) => {
      const p = shuffledData[i];
      let specificHint = "";
      if (templateIdx === 2) specificHint = `Bài toán "Nhiều hơn": Con lấy số cây của Hoa cộng với phần nhiều hơn. Phép tính: ${p.a} + ${p.b}.`;
      else specificHint = `Bài toán hỏi "Tất cả" hoặc "Cả hai": Con thực hiện phép cộng. Phép tính: ${p.a} + ${p.b}.`;

      questions.push({
        id: `ex3_add_g${groupId}_${i}`,
        text: `Câu ${i + 1}: ${addTemplates[templateIdx](p.a, p.b)}`,
        options: generateOptions(p.a + p.b),
        hint: specificHint,
        exerciseType: 3
      });
    });

  } else {
    const subTemplates = [
      (a: number, b: number) => `Hùng có ${a} viên bi, Hùng cho em ${b} viên bi. Hỏi Hùng còn lại bao nhiêu viên bi?`,
      (a: number, b: number) => `Bác Nam nuôi ${a} con gà, trong đó có ${b} con gà mái. Hỏi bác Nam nuôi bao nhiêu con gà trống?`,
      (a: number, b: number) => `Mẹ có ${a} quả trứng gà, mẹ bán đi ${b} quả trứng gà. Hỏi mẹ còn lại bao nhiêu quả trứng gà?`,
      (a: number, b: number) => `Lớp 2A trồng được ${a} cây hoa. Lớp 2B trồng được ít hơn lớp 2A ${b} cây hoa. Hỏi lớp 2B trồng được bao nhiêu cây hoa?`,
      (a: number, b: number) => `Năm nay anh Tuấn ${a} tuổi, Dũng ít hơn anh Tuấn ${b} tuổi. Hỏi năm nay Dũng bao nhiêu tuổi?`
    ];

    let dataPool: {a: number, b: number}[] = [];
    if (groupId === 1) dataPool = [{a:11,b:2},{a:11,b:3},{a:11,b:4},{a:11,b:5},{a:11,b:6},{a:11,b:7},{a:11,b:8},{a:11,b:9}];
    else if (groupId === 2) dataPool = [{a:12,b:3},{a:12,b:4},{a:12,b:5},{a:12,b:6},{a:12,b:7},{a:12,b:8},{a:12,b:9}];
    else if (groupId === 3) dataPool = [{a:13,b:4},{a:13,b:5},{a:13,b:6},{a:13,b:7},{a:13,b:8},{a:13,b:9}];
    else if (groupId === 4) dataPool = [{a:14,b:5},{a:14,b:6},{a:14,b:7},{a:14,b:8},{a:14,b:9},{a:15,b:6},{a:15,b:7},{a:15,b:8},{a:15,b:9}];
    else if (groupId === 5) dataPool = [{a:16,b:7},{a:16,b:8},{a:16,b:9},{a:17,b:8},{a:17,b:9},{a:18,b:9}];

    const shuffledData = shuffleArray(dataPool).slice(0, 5);
    const shuffledTemplates = shuffleArray([...Array(5).keys()]);

    shuffledTemplates.forEach((templateIdx, i) => {
      const p = shuffledData[i];
      let specificHint = "";
      if (templateIdx === 0 || templateIdx === 2) specificHint = `Bài toán "Bán đi" hoặc "Cho đi": Con thực hiện phép trừ để tìm số còn lại. Phép tính: ${p.a} - ${p.b}.`;
      else if (templateIdx === 3 || templateIdx === 4) specificHint = `Bài toán "Ít hơn": Con lấy số lớn trừ đi phần ít hơn để tìm số bé. Phép tính: ${p.a} - ${p.b}.`;
      else specificHint = `Biết tổng số gà và số gà mái, muốn tìm số gà trống con thực hiện phép trừ. Phép tính: ${p.a} - ${p.b}.`;

      questions.push({
        id: `ex3_sub_g${groupId}_${i}`,
        text: `Câu ${i + 1}: ${subTemplates[templateIdx](p.a, p.b)}`,
        options: generateOptions(p.a - p.b),
        hint: specificHint,
        exerciseType: 3
      });
    });
  }

  return questions;
};

export const generateGameData = (groupId: number, type: 'multiply' | 'divide'): Question[] => {
  return [
    ...generateExercise1(groupId, type),
    ...generateExercise2(groupId, type),
    ...generateExercise3(groupId, type)
  ];
};
