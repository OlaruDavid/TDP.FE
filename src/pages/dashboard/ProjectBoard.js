import { useEffect, useState } from "react";
import { Box, Typography, Card, CardContent, Stack } from "@mui/material";
import { DndContext, closestCorners, useDroppable } from "@dnd-kit/core";
import { useProject } from "../../components/ProjectContext";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useNavigate, useParams } from "react-router-dom";

function SortableCard({ item, onOpen, isOwner }) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: !isOwner });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Card
      ref={setNodeRef}
      {...attributes}
      {...(isOwner ? listeners : {})}
      onDoubleClick={() => isOwner && onOpen(item)}
      style={style}
      sx={{
        borderRadius: 2,
        cursor: isOwner ? "grab" : "default",
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      <CardContent sx={{ ps: 1.5 }}>
        <Typography fontWeight={600} fontSize={14} mb={1}>
          {item.title}
        </Typography>

        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              bgcolor: item.taskColor || "grey",
            }}
          />
          <Typography variant="caption" color="text.secondary">
            {item.taskName}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

function Column({ id, column, children }) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        minWidth: 280,
        bgcolor: "background.paper",
        borderRadius: 2,
        p: 2,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Typography fontWeight={700} mb={2}>
        {column.title}
      </Typography>
      {children}
    </Box>
  );
}

export default function ProjectBoard() {
  const cancelMembers = useProject();
  const isOwner = cancelMembers.role === "owner";
  const { slug } = useParams();
  const [columns, setColumns] = useState({
    todo: { title: "To Do", items: [] },
    progress: { title: "In Progress", items: [] },
    done: { title: "Done", items: [] },
  });
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;

      const pRes = await fetch(
        `http://localhost:5278/api/projects/${slug}?userId=${user.userId}`,
      );
      const p = await pRes.json();

      const res = await fetch(
        `http://localhost:5278/api/projects/${p.id}/board`,
      );
      const data = await res.json();

      const cols = {
        todo: { title: "To Do", items: [] },
        progress: { title: "In Progress", items: [] },
        done: { title: "Done", items: [] },
      };

      data.forEach((i) => {
        cols[i.column].items.push({
          id: i.id,
          title: i.title,
          taskName: i.taskName,
          taskColor: i.taskColor,
          taskId: i.taskId,
        });
      });

      setColumns(cols);
    };

    load();
  }, [slug]);

  const findColumn = (itemId) =>
    Object.keys(columns).find((colId) =>
      columns[colId].items.some((i) => i.id === itemId),
    );

  const handleDragEnd = async ({ active, over }) => {
    if (!over) return;

    const activeCol = findColumn(active.id);
    const overCol = findColumn(over.id) || over.id;

    if (!activeCol || !overCol) return;

    let newPosition = 0;

    if (activeCol === overCol) {
      const items = columns[activeCol].items;
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);

      if (oldIndex === newIndex) return;

      const newItems = arrayMove(items, oldIndex, newIndex);
      newPosition = newIndex;

      setColumns({
        ...columns,
        [activeCol]: {
          ...columns[activeCol],
          items: newItems,
        },
      });
    } else {
      const sourceItems = [...columns[activeCol].items];
      const destItems = [...columns[overCol].items];

      const index = sourceItems.findIndex((i) => i.id === active.id);
      const [moved] = sourceItems.splice(index, 1);
      destItems.push(moved);

      newPosition = destItems.length - 1;

      setColumns({
        ...columns,
        [activeCol]: { ...columns[activeCol], items: sourceItems },
        [overCol]: { ...columns[overCol], items: destItems },
      });
    }

    // 🔽 AICI se face apelul către backend
    const user = JSON.parse(localStorage.getItem("user"));
    await fetch(`http://localhost:5278/api/subtasks/${active.id}/move`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        column: overCol,
        position: newPosition,
        userId: user.userId,
      }),
    });
  };

  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragEnd={isOwner ? handleDragEnd : undefined}
    >
      <Box
        sx={{
          display: "flex",
          gap: 3,
          justifyContent: "center",
          alignItems: "flex-start",
          height: "100%",
        }}
      >
        {Object.entries(columns).map(([id, col]) => (
          <Column key={id} id={id} column={col}>
            <SortableContext
              items={col.items.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <Stack spacing={2}>
                {col.items.map((item) => (
                  <SortableCard
                    key={item.id}
                    isOwner={isOwner}
                    item={item}
                    onOpen={(it) =>
                      navigate(`/app/projects/${slug}/tasks?open=${it.taskId}`)
                    }
                  />
                ))}
              </Stack>
            </SortableContext>
          </Column>
        ))}
      </Box>
    </DndContext>
  );
}
