const task_input = document.querySelector("#task");
const add_button = document.querySelector("#add");
const tasks_div = document.querySelector(".tasks");
let tasks = [];

if (window.localStorage.getItem("tasks")) {
  let stored = JSON.parse(window.localStorage.getItem("tasks"));
  tasks_div.innerHTML = "";

  stored.forEach((st_tsk) => {
    let task = document.createElement("div");
    task.classList.add("task");

    let task_title = document.createElement("h2");
    task_title.innerText = st_tsk.title;

    let del_task = document.createElement("button");
    del_task.classList.add("delet-task");
    del_task.innerText = "حذف";

    task.append(task_title, del_task);
    tasks_div.appendChild(task);
  })
}

add_button.addEventListener("click", function () {
  if (task_input.value !== "") {
    let task_name = task_input.value;

    let task = document.createElement("div");
    task.classList.add("task");
    task.setAttribute('data-id', Date.now())
    let id = task.getAttribute('data-id')

    let task_title = document.createElement("h2");
    task_title.innerText = task_name;

    let del_task = document.createElement("button");
    del_task.classList.add("delet-task");
    del_task.innerText = "حذف";

    task.append(task_title, del_task);
    tasks_div.appendChild(task);
    task_input.value = "";

    let task_obj = {title: task_name, id: id};

    tasks.push(task_obj);
    del();
    window.localStorage.setItem("tasks", JSON.stringify(tasks));
  } else {
    alert("الرجاء كتاب اسم المهم");
  }
});

let del_btns = document.querySelectorAll(".delet-task");
function del() {
  del_btns = document.querySelectorAll(".delet-task");
  del_btns.forEach((button) => {
    button.addEventListener("click", function () {
      let id = this.parentElement.getAttribute('data-id');
      tasks = tasks.filter((tsk) => tsk.id !== id);
      window.localStorage.setItem("tasks", JSON.stringify(tasks));

      this.parentElement.remove();
    });
  });
}

window.onload = function () {
  del();
};
